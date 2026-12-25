// The engine behind every shader in the catalogue: a canvas that runs
// a fragment shader over its whole area. No framework code.

/** A uniform's value. Its GLSL type is read from the compiled shader, so `[1, 2]` fills a vec2, an ivec2 or a vec2 array alike. */
export type ShaderValue = number | boolean | readonly number[] | Float32Array | Int32Array

/** An image URL (same origin, or served with CORS), or anything WebGL can upload: a canvas, a video, an ImageBitmap. */
export type ShaderTexture = string | TexImageSource

export type ShaderFrame = {
  /** Seconds since the start, times `speed`. Frozen at `still` under reduced motion. */
  time: number
  /** Drawing-buffer size in device pixels. */
  width: number
  height: number
  /** Drawing-buffer pixels per CSS pixel. */
  pixelRatio: number
  /** The visitor asks for reduced motion. */
  reduced: boolean
  /** Sets a uniform for this frame and the next ones. */
  set: (name: string, value: ShaderValue) => void
  /** Uploads a texture again, e.g. a canvas you just redrew. */
  texture: (name: string, source: TexImageSource) => void
}

export type ShaderOptions = {
  /**
   * GLSL ES 3.00 without the `#version` line. It is given `uResolution` (vec2,
   * device pixels), `uTime` (float, seconds), `uPixelRatio` (float) and
   * `uPointer` (vec3: x and y in device pixels from the bottom left, z from 0
   * to 1 while the pointer is over it), and writes `fragColor`.
   */
  fragment: string
  /**
   * A first pass, drawn into an offscreen texture the size of the canvas that
   * `fragment` reads as `uniform sampler2D uBuffer`. Same header and uniforms
   * as `fragment`. For effects that sample a field many times per pixel.
   */
  buffer?: string
  /** Numbers and vectors, by uniform name. */
  uniforms?: Record<string, ShaderValue>
  /** Any CSS colour, theme variables included, as a vec3 uniform. Follows a theme switch. */
  colors?: Record<string, string>
  /** sampler2D uniforms. A `<name>Size` vec2, if declared, gets the image's size, and stays (0, 0) until it has loaded. */
  textures?: Record<string, ShaderTexture | undefined>
  /** Run every frame. Turn it off for a still image that only redraws when something changes. */
  animate?: boolean
  speed?: number
  /** The time shown under reduced motion. */
  still?: number
  /** Fraction of the device pixels to render, from 0.25 to 1. Soft fields look the same at 0.5 for a quarter of the work. */
  resolution?: number
  /** Feed `uPointer`. */
  pointer?: boolean
  /** Draw a transparent canvas above the content instead of behind it. */
  overlay?: boolean
  /** CSS background shown when WebGL 2 is not available. */
  fallback?: string
  /** Runs before each frame. Return true to ask for another one. */
  frame?: (frame: ShaderFrame) => boolean | void
  /** The program is compiled, every image has loaded and the first frame is drawn. */
  onLoad?: (shader: ShaderHandle) => void
  /** WebGL 2 is missing, the shader did not compile, an image failed, or the GPU dropped the context. */
  onError?: (reason: 'webgl' | 'compile' | 'image' | 'lost', detail?: string) => void
}

const HEADER = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelRatio;
uniform vec3 uPointer;
out vec4 fragColor;
`

// One triangle that covers the clip space, without a vertex buffer.
const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0);
}`

const MAX_TEXTURE = 2048

/** `last` and `cache` hold what the program already has, so an unchanged value costs no GL call. */
type Uniform = {
  program: WebGLProgram
  location: WebGLUniformLocation
  type: number
  last: number
  cache: Float32Array | Int32Array | null
}
type Pass = {
  program: WebGLProgram
  uniforms: Map<string, Uniform>
  resolution?: Uniform
  time?: Uniform
  pixelRatio?: Uniform
  pointer?: Uniform
}

/** The texture unit that holds the buffer pass, out of the way of the user's textures. */
const BUFFER_UNIT = 15
type Texture = {
  source: ShaderTexture
  unit: number
  texture: WebGLTexture | null
  image: TexImageSource | null
  width: number
  height: number
}

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads a probe's computed colour, whatever its syntax, as straight sRGB from 0 to 1. */
function readColor(probe: HTMLElement): [number, number, number] {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return [0.5, 0.5, 0.5]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

/** Loads an image. SVGs are rasterised at twice their size so they stay sharp; large images are scaled down. */
function loadImage(url: string): Promise<TexImageSource> {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  image.decoding = 'async'
  image.src = url
  return image.decode().then(() => {
    const svg = /\.svg(\?|#|$)/i.test(url)
    const width = image.naturalWidth || 1600
    const height = image.naturalHeight || 1000
    const scale = Math.min(svg ? 2 : 1, MAX_TEXTURE / Math.max(width, height))
    if (scale === 1 && image.naturalWidth) return image
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas
  })
}

type Client = { lost: () => void; restored: () => void }

/**
 * One WebGL 2 context for every shader on the page. Browsers keep about 16
 * live contexts and drop the oldest past that, so a page of shaders would go
 * blank and flicker. Each shader draws here, then copies its frame into its
 * own 2D canvas. Null when WebGL 2 is missing.
 */
let shared:
  { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; clients: Set<Client> } | null | undefined

function sharedContext() {
  if (shared !== undefined) return shared
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) return (shared = null)
  const clients = new Set<Client>()
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    for (const client of clients) client.lost()
  })
  canvas.addEventListener('webglcontextrestored', () => {
    for (const client of clients) client.restored()
  })
  return (shared = { canvas, gl, clients })
}

/** Uploads a value if the program does not hold it yet. Allocation-free once a uniform has been set. */
function apply(gl: WebGL2RenderingContext, uniform: Uniform, value: ShaderValue) {
  const { location, type } = uniform
  if (typeof value === 'number' || typeof value === 'boolean') {
    const v = value === true ? 1 : value === false ? 0 : value
    if (type === gl.FLOAT || type === gl.INT || type === gl.BOOL) {
      if (uniform.last === v) return
      uniform.last = v
      uniform.cache = null
      gl.useProgram(uniform.program)
      if (type === gl.FLOAT) gl.uniform1f(location, v)
      else gl.uniform1i(location, v)
      return
    }
  }
  const scalar = typeof value === 'number' || typeof value === 'boolean'
  const length = scalar ? 1 : (value as ArrayLike<number>).length
  const ints =
    type === gl.INT ||
    type === gl.BOOL ||
    type === gl.INT_VEC2 ||
    type === gl.BOOL_VEC2 ||
    type === gl.INT_VEC3 ||
    type === gl.BOOL_VEC3 ||
    type === gl.INT_VEC4 ||
    type === gl.BOOL_VEC4
  let cache = uniform.cache
  let changed = !cache || cache.length !== length || ints !== cache instanceof Int32Array
  if (changed) cache = uniform.cache = ints ? new Int32Array(length) : new Float32Array(length)
  for (let i = 0; i < length; i++) {
    const raw = scalar
      ? value === true
        ? 1
        : value === false
          ? 0
          : (value as number)
      : (value as ArrayLike<number>)[i]!
    const v = ints ? raw | 0 : Math.fround(raw)
    if (cache![i] !== v) {
      cache![i] = v
      changed = true
    }
  }
  if (!changed) return
  uniform.last = NaN
  gl.useProgram(uniform.program)
  upload(gl, type, location, cache!)
}

function upload(
  gl: WebGL2RenderingContext,
  type: number,
  location: WebGLUniformLocation,
  data: Float32Array | Int32Array,
) {
  switch (type) {
    case gl.FLOAT:
      return gl.uniform1fv(location, data as Float32Array)
    case gl.FLOAT_VEC2:
      return gl.uniform2fv(location, data as Float32Array)
    case gl.FLOAT_VEC3:
      return gl.uniform3fv(location, data as Float32Array)
    case gl.FLOAT_VEC4:
      return gl.uniform4fv(location, data as Float32Array)
    case gl.FLOAT_MAT2:
      return gl.uniformMatrix2fv(location, false, data as Float32Array)
    case gl.FLOAT_MAT3:
      return gl.uniformMatrix3fv(location, false, data as Float32Array)
    case gl.INT:
    case gl.BOOL:
      return gl.uniform1iv(location, data as Int32Array)
    case gl.INT_VEC2:
    case gl.BOOL_VEC2:
      return gl.uniform2iv(location, data as Int32Array)
    case gl.INT_VEC3:
    case gl.BOOL_VEC3:
      return gl.uniform3iv(location, data as Int32Array)
    case gl.INT_VEC4:
    case gl.BOOL_VEC4:
      return gl.uniform4iv(location, data as Int32Array)
  }
}

/** The built-in float, vec2 and vec3 uniforms, set every frame from numbers, without an array. */
function put(
  gl: WebGL2RenderingContext,
  uniform: Uniform | undefined,
  a: number,
  b?: number,
  c?: number,
) {
  if (!uniform) return
  if (b === undefined) {
    if (uniform.last === a) return
    uniform.last = a
    uniform.cache = null
    gl.useProgram(uniform.program)
    gl.uniform1f(uniform.location, a)
    return
  }
  const n = c === undefined ? 2 : 3
  let cache = uniform.cache
  let changed = false
  if (!(cache instanceof Float32Array) || cache.length !== n) {
    cache = uniform.cache = new Float32Array(n)
    changed = true
  }
  const f = Math.fround
  const x = c ?? 0
  if (cache[0] !== f(a) || cache[1] !== f(b) || (n === 3 && cache[2] !== f(x))) {
    cache[0] = a
    cache[1] = b
    if (n === 3) cache[2] = x
    changed = true
  }
  if (!changed) return
  uniform.last = NaN
  gl.useProgram(uniform.program)
  if (n === 2) gl.uniform2f(uniform.location, cache[0]!, cache[1]!)
  else gl.uniform3f(uniform.location, cache[0]!, cache[1]!, cache[2]!)
}

/**
 * One animation loop for every shader on the page. A job stays in the list
 * while its `run` returns true; the loop sleeps when the list is empty and
 * while the tab is hidden.
 */
type Job = { run: (now: number) => boolean; reset: () => void }
const jobs: Job[] = []
let loop = 0
let listening = false

function pump(now: number) {
  loop = 0
  const count = jobs.length
  let kept = 0
  for (let i = 0; i < count; i++) {
    const job = jobs[i]!
    if (job.run(now)) jobs[kept++] = job
  }
  // Jobs queued while running wait for the next frame.
  for (let i = count; i < jobs.length; i++) jobs[kept++] = jobs[i]!
  jobs.length = kept
  if (kept && !document.hidden) loop = requestAnimationFrame(pump)
}

function enqueue(job: Job) {
  if (!listening) {
    listening = true
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(loop)
        loop = 0
        return
      }
      for (let i = 0; i < jobs.length; i++) jobs[i]!.reset()
      if (jobs.length && !loop) loop = requestAnimationFrame(pump)
    })
  }
  jobs.push(job)
  if (!loop && !document.hidden) loop = requestAnimationFrame(pump)
}

/** One IntersectionObserver and one ResizeObserver for every shader. */
type Watched = { visible: (visible: boolean) => void; resize: () => void }
const watched = new Map<Element, Watched>()
let intersections: IntersectionObserver | undefined
let resizes: ResizeObserver | undefined

function watch(root: Element, target: Watched) {
  watched.set(root, target)
  intersections ??= new IntersectionObserver((entries) => {
    for (const entry of entries) watched.get(entry.target)?.visible(entry.isIntersecting)
  })
  resizes ??= new ResizeObserver((entries) => {
    for (const entry of entries) watched.get(entry.target)?.resize()
  })
  intersections.observe(root)
  resizes.observe(root)
}

function unwatch(root: Element) {
  watched.delete(root)
  intersections?.unobserve(root)
  resizes?.unobserve(root)
}

function sizeOf(source: TexImageSource): [number, number] {
  if (source instanceof HTMLImageElement) return [source.naturalWidth, source.naturalHeight]
  if (source instanceof HTMLVideoElement) return [source.videoWidth, source.videoHeight]
  if (typeof VideoFrame !== 'undefined' && source instanceof VideoFrame)
    return [source.displayWidth, source.displayHeight]
  return [(source as { width: number }).width, (source as { height: number }).height]
}

/**
 * Runs `fragment` in a canvas that fills `root` (which should be positioned).
 * It renders at the element's size, pauses off screen, and holds one frame
 * under reduced motion.
 */
export function createShader(root: HTMLElement, initial: ShaderOptions): ShaderHandle {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none'
  const context = sharedContext()
  const copy = context && canvas.getContext('2d')

  if (!context || !copy) {
    if (options.fallback) root.style.background = options.fallback
    queueMicrotask(() => options.onError?.('webgl'))
    return {
      update(next: ShaderOptions) {
        options = next
        if (next.fallback) root.style.background = next.fallback
      },
      render() {},
      toDataURL: () => null,
      canvas: null,
      destroy() {},
    }
  }
  const { gl } = context
  if (options.overlay) {
    canvas.style.zIndex = '1'
    root.append(canvas)
  } else root.prepend(canvas)

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = reducedQuery.matches
  // The main pass first, then the buffer pass if there is one.
  let passes: Pass[] = []
  let fragmentSource = ''
  let bufferSource: string | undefined
  let target: {
    framebuffer: WebGLFramebuffer
    texture: WebGLTexture
    width: number
    height: number
  } | null = null
  const textures = new Map<string, Texture>()
  // The same textures as an array, so a frame loops without an iterator.
  let textureList: Texture[] = []
  const probes = new Map<string, HTMLElement>()
  const colors = new Map<string, [number, number, number]>()
  let width = 1
  let height = 1
  let pixelRatio = 1
  let time = options.still ?? 10
  let last = 0
  // In the shared loop, and whether something asked for a frame while it ran.
  let queued = false
  let rerun = false
  let visible = true
  let lost = gl.isContextLost()
  let loaded = false
  const pointer = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0 }

  const report = (reason: 'webgl' | 'compile' | 'image' | 'lost', detail?: string) =>
    options.onError?.(reason, detail)

  const setUniform = (name: string, value: ShaderValue) => {
    for (let i = 0; i < passes.length; i++) {
      const uniform = passes[i]!.uniforms.get(name)
      if (uniform) apply(gl, uniform, value)
    }
  }

  const setSampler = (name: string, unit: number) => {
    for (let i = 0; i < passes.length; i++) {
      const uniform = passes[i]!.uniforms.get(name)
      if (!uniform) continue
      gl.useProgram(uniform.program)
      gl.uniform1i(uniform.location, unit)
    }
  }

  const uploadTexture = (entry: Texture, source: TexImageSource) => {
    entry.image = source
    ;[entry.width, entry.height] = sizeOf(source)
    entry.texture ??= gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + entry.unit)
    gl.bindTexture(gl.TEXTURE_2D, entry.texture)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    // Mipmaps keep an image or a glyph atlas clean when it is drawn much smaller than it is.
    const video = source instanceof HTMLVideoElement
    if (!video) gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      video ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR,
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }

  const link = (fragment: string): Pass | null => {
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, HEADER + fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(shader) ?? ''
        console.warn(`Shader did not compile:\n${log}`)
        report('compile', log)
      }
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      return null
    }
    const uniforms = new Map<string, Uniform>()
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    for (let i = 0; i < count; i++) {
      const info = gl.getActiveUniform(program, i)
      const location = info && gl.getUniformLocation(program, info.name)
      if (info && location)
        uniforms.set(info.name.replace(/\[0\]$/, ''), {
          program,
          location,
          type: info.type,
          last: NaN,
          cache: null,
        })
    }
    return {
      program,
      uniforms,
      resolution: uniforms.get('uResolution'),
      time: uniforms.get('uTime'),
      pixelRatio: uniforms.get('uPixelRatio'),
      pointer: uniforms.get('uPointer'),
    }
  }

  const compile = () => {
    for (const pass of passes) gl.deleteProgram(pass.program)
    passes = []
    fragmentSource = options.fragment
    bufferSource = options.buffer
    const main = link(options.fragment)
    if (!main) return
    const buffer = options.buffer ? link(options.buffer) : null
    if (options.buffer && !buffer) {
      gl.deleteProgram(main.program)
      return
    }
    passes = buffer ? [main, buffer] : [main]
    for (const [name, value] of Object.entries(options.uniforms ?? {})) setUniform(name, value)
    for (const [name, value] of colors) setUniform(name, value)
    for (const [name, entry] of textures) {
      setSampler(name, entry.unit)
      setUniform(`${name}Size`, [entry.width, entry.height])
    }
    setSampler('uBuffer', BUFFER_UNIT)
  }

  /** Sizes the buffer pass's texture to the canvas. */
  const syncTarget = () => {
    if (passes.length < 2) return null
    if (target && target.width === width && target.height === height) return target
    if (target) {
      gl.deleteFramebuffer(target.framebuffer)
      gl.deleteTexture(target.texture)
    }
    const texture = gl.createTexture()
    const framebuffer = gl.createFramebuffer()
    gl.activeTexture(gl.TEXTURE0 + BUFFER_UNIT)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    target = { framebuffer, texture, width, height }
    return target
  }

  const syncColors = () => {
    const wanted = options.colors ?? {}
    let changed = false
    for (const [name, probe] of probes)
      if (!(name in wanted)) {
        probe.remove()
        probes.delete(name)
        colors.delete(name)
      }
    for (const [name, value] of Object.entries(wanted)) {
      let probe = probes.get(name)
      if (!probe) {
        probe = document.createElement('span')
        probe.style.cssText =
          'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
        probe.addEventListener('transitionend', recolor)
        root.append(probe)
        probes.set(name, probe)
      }
      if (probe.dataset.value === value && colors.has(name)) continue
      probe.dataset.value = value
      probe.style.color = value
      changed = true
    }
    if (changed) recolor()
  }

  function recolor() {
    for (const [name, probe] of probes) {
      const value = readColor(probe)
      colors.set(name, value)
      setUniform(name, value)
    }
    request()
  }

  const syncTextures = () => {
    const wanted = options.textures ?? {}
    let unit = 0
    for (const [name, entry] of textures)
      if (wanted[name] === undefined) {
        gl.deleteTexture(entry.texture)
        textures.delete(name)
      }
    for (const [name, source] of Object.entries(wanted)) {
      if (source === undefined) continue
      const current = textures.get(name)
      if (current?.source === source) {
        unit = Math.max(unit, current.unit + 1)
        continue
      }
      const entry: Texture = current ?? {
        source,
        unit: textures.size,
        texture: null,
        image: null,
        width: 0,
        height: 0,
      }
      entry.source = source
      textures.set(name, entry)
      setSampler(name, entry.unit)
      if (typeof source !== 'string') {
        uploadTexture(entry, source)
        setUniform(`${name}Size`, [entry.width, entry.height])
        continue
      }
      loaded = false
      entry.width = entry.height = 0
      setUniform(`${name}Size`, [0, 0])
      loadImage(source).then(
        (image) => {
          if (entry.source !== source || textures.get(name) !== entry || destroyed) return
          uploadTexture(entry, image)
          setUniform(`${name}Size`, [entry.width, entry.height])
          request()
        },
        () => {
          if (entry.source === source && !destroyed) report('image', source)
        },
      )
    }
    textureList = [...textures.values()]
  }

  const ready = () =>
    passes.length > 0 &&
    textureList.every((entry) => typeof entry.source !== 'string' || entry.image)

  // Handed to `frame` every time; its fields are rewritten, nothing is allocated.
  const frameState: ShaderFrame = {
    time: 0,
    width: 0,
    height: 0,
    pixelRatio: 1,
    reduced: false,
    set: setUniform,
    texture: (name, source) => {
      const entry = textures.get(name)
      if (entry) uploadTexture(entry, source)
    },
  }

  const draw = () => {
    if (!passes.length || lost) return false
    frameState.time = time
    frameState.width = width
    frameState.height = height
    frameState.pixelRatio = pixelRatio
    frameState.reduced = reduced
    const more = options.frame?.(frameState) === true
    for (let i = 0; i < textureList.length; i++) {
      const entry = textureList[i]!
      if (entry.image instanceof HTMLVideoElement && entry.image.readyState >= 2)
        uploadTexture(entry, entry.image)
    }
    // The context is shared: bind this shader's textures (or nothing, while one loads) to its units.
    for (let i = 0; i < textureList.length; i++) {
      const entry = textureList[i]!
      gl.activeTexture(gl.TEXTURE0 + entry.unit)
      gl.bindTexture(gl.TEXTURE_2D, entry.texture)
    }
    const surface = context.canvas
    if (surface.width < width) surface.width = width
    if (surface.height < height) surface.height = height
    gl.viewport(0, 0, width, height)
    const buffer = syncTarget()
    if (buffer) {
      const pass = passes[1]!
      put(gl, pass.resolution, width, height)
      put(gl, pass.time, time)
      put(gl, pass.pixelRatio, pixelRatio)
      put(gl, pass.pointer, pointer.x, pointer.y, pointer.z)
      gl.useProgram(pass.program)
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer.framebuffer)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.activeTexture(gl.TEXTURE0 + BUFFER_UNIT)
      gl.bindTexture(gl.TEXTURE_2D, buffer.texture)
    }
    const main = passes[0]!
    put(gl, main.resolution, width, height)
    put(gl, main.time, time)
    put(gl, main.pixelRatio, pixelRatio)
    put(gl, main.pointer, pointer.x, pointer.y, pointer.z)
    gl.useProgram(main.program)
    // An overlay keeps the alpha it writes; anything else is opaque, as its own canvas was.
    gl.clearColor(0, 0, 0, options.overlay ? 0 : 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (!options.overlay) gl.colorMask(true, true, true, false)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.colorMask(true, true, true, true)
    // Copy the frame out now, before the shared buffer is drawn over or presented.
    copy.globalCompositeOperation = 'copy'
    copy.drawImage(surface, 0, surface.height - height, width, height, 0, 0, width, height)
    if (!loaded && ready()) {
      loaded = true
      queueMicrotask(() => {
        if (!destroyed) options.onLoad?.(handle)
      })
    }
    return more
  }

  const easePointer = () => {
    const k = reduced ? 1 : 0.12
    pointer.x += (pointer.tx - pointer.x) * k
    pointer.y += (pointer.ty - pointer.y) * k
    pointer.z += (pointer.tz - pointer.z) * (reduced ? 1 : 0.06)
    return (
      Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.5 ||
      Math.abs(pointer.tz - pointer.z) > 0.004
    )
  }

  const tick = (now: number) => {
    rerun = false
    if (destroyed || !visible || lost) {
      queued = false
      return false
    }
    const running = options.animate !== false && !reduced
    if (reduced) time = options.still ?? 10
    else time += (Math.min(now - (last || now), 50) / 1000) * (options.speed ?? 1)
    last = now
    const easing = easePointer()
    const more = draw()
    if (running || easing || more || rerun) return true
    last = 0
    queued = false
    return false
  }
  const job: Job = {
    run: tick,
    reset: () => {
      last = 0
    },
  }

  function request() {
    if (queued) rerun = true
    else if (visible && !lost && !destroyed) {
      queued = true
      enqueue(job)
    }
  }

  const resize = () => {
    const rect = root.getBoundingClientRect()
    const scale =
      Math.min(2, window.devicePixelRatio || 1) *
      Math.min(1, Math.max(0.25, options.resolution ?? 1))
    width = Math.max(1, Math.round(rect.width * scale))
    height = Math.max(1, Math.round(rect.height * scale))
    pixelRatio = width / Math.max(1, root.clientWidth || rect.width)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    if (!queued) draw()
  }

  const aim = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    const scale = width / Math.max(1, rect.width)
    pointer.tx = (event.clientX - rect.left) * scale
    pointer.ty = (rect.bottom - event.clientY) * scale
    if (pointer.z < 0.01) {
      pointer.x = pointer.tx
      pointer.y = pointer.ty
    }
    pointer.tz = 1
    request()
  }
  const away = () => {
    pointer.tz = 0
    request()
  }
  let listening = false
  const syncPointer = () => {
    const want = !!options.pointer
    if (want === listening) return
    listening = want
    if (want) {
      root.addEventListener('pointermove', aim)
      root.addEventListener('pointerdown', aim)
      root.addEventListener('pointerleave', away)
    } else {
      root.removeEventListener('pointermove', aim)
      root.removeEventListener('pointerdown', aim)
      root.removeEventListener('pointerleave', away)
      away()
    }
  }

  const onLost = () => {
    lost = true
    report('lost')
  }
  const onRestored = () => {
    lost = false
    target = null
    for (const entry of textureList) {
      entry.texture = null
      if (entry.image) uploadTexture(entry, entry.image)
    }
    compile()
    resize()
    request()
  }
  const onReduced = () => {
    reduced = reducedQuery.matches
    request()
  }

  let destroyed = false
  compile()
  syncColors()
  syncTextures()
  syncPointer()
  watch(root, {
    resize,
    visible: (next) => {
      visible = next
      last = 0
      request()
    },
  })
  const client: Client = { lost: onLost, restored: onRestored }
  context.clients.add(client)
  reducedQuery.addEventListener('change', onReduced)
  resize()
  request()

  const handle = {
    /** Applies new options. A new `fragment` recompiles the program. */
    update(next: ShaderOptions) {
      const resized = next.resolution !== options.resolution
      options = next
      if (next.fragment !== fragmentSource || next.buffer !== bufferSource) compile()
      else for (const [name, value] of Object.entries(next.uniforms ?? {})) setUniform(name, value)
      syncColors()
      syncTextures()
      syncPointer()
      if (resized) resize()
      request()
    },
    /** Draws a frame now, e.g. after `frame` would set something new. */
    render() {
      request()
    },
    /** Draws a frame and returns it as a data URL, or null before the shader is ready. */
    toDataURL(type = 'image/png', quality?: number) {
      if (!ready()) return null
      draw()
      return canvas.toDataURL(type, quality)
    },
    canvas: canvas as HTMLCanvasElement | null,
    destroy() {
      destroyed = true
      unwatch(root)
      options = { ...options, pointer: false }
      syncPointer()
      context.clients.delete(client)
      reducedQuery.removeEventListener('change', onReduced)
      for (const probe of probes.values()) probe.remove()
      for (const entry of textures.values()) gl.deleteTexture(entry.texture)
      for (const pass of passes) gl.deleteProgram(pass.program)
      if (target) {
        gl.deleteFramebuffer(target.framebuffer)
        gl.deleteTexture(target.texture)
      }
      canvas.remove()
    },
  }
  return handle
}

export type ShaderHandle = {
  update: (next: ShaderOptions) => void
  render: () => void
  toDataURL: (type?: string, quality?: number) => string | null
  canvas: HTMLCanvasElement | null
  destroy: () => void
}
