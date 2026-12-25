import { createShader, type ShaderFrame, type ShaderOptions } from '../shader/shader.core'

export type RippleImageOptions = {
  /** Image URL (same origin, or served with CORS). */
  src: string
  /** From 0 to 2: how far the water bends the picture. */
  amplitude?: number
  /** Leave a light wake behind the moving pointer, not only on click. */
  trail?: boolean
  /** Shown while the image loads, any CSS colour. */
  paper?: string
}

const MAX = 16

const FRAGMENT = `
uniform float uAmp;
uniform vec3 uPaper;
uniform vec4 uDrops[${MAX}];
uniform sampler2D uPicture;
uniform vec2 uPictureSize;
void main(){
  vec2 px = gl_FragCoord.xy;
  if (uPictureSize.x <= 0.0) { fragColor = vec4(uPaper, 1.0); return; }
  float wl = 0.045 * uResolution.y, front = 0.38 * uResolution.y;
  vec2 off = vec2(0.0);
  float shade = 0.0;
  for (int i = 0; i < ${MAX}; i++){
    vec4 d = uDrops[i];
    float age = uTime - d.z;
    if (d.w <= 0.0 || age < 0.0 || age > 3.0) continue;
    vec2 dv = px - d.xy;
    float dist = length(dv);
    // a ring travelling outwards: a sine packet under a gaussian envelope that fades with age
    float x = dist - age * front;
    float env = exp(-x * x / (wl * wl * 3.0)) * exp(-age * 1.5) * d.w * smoothstep(0.0, wl, dist);
    float ph = x / wl * 6.2831853;
    off += dv / max(dist, 1e-3) * sin(ph) * env;
    shade += cos(ph) * env;
  }
  vec2 q = px + off * uAmp * 0.014 * uResolution.y;
  float s = max(uResolution.x / uPictureSize.x, uResolution.y / uPictureSize.y);
  vec3 col = texture(uPicture, (q - 0.5 * uResolution) / (uPictureSize * s) + 0.5).rgb;
  // the slope of the wave catches a little light
  col += shade * uAmp * 0.07;
  fragColor = vec4(col, 1.0);
}`

/**
 * An image you can drop stones into. Drops live in a ring buffer uniform and
 * are stamped with the shader's own clock; the engine keeps drawing while any
 * ripple is still moving and stops when the water is still.
 */
export function createRippleImage(root: HTMLElement, initial: RippleImageOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // x, y (device px, origin bottom left), start time, strength
  const drops = new Float32Array(MAX * 4)
  const pending: { x: number; y: number; strength: number }[] = []
  let next = 0
  let lastDrop = 0
  let lastX = -1e9
  let lastY = -1e9

  const frame = (f: ShaderFrame) => {
    for (const drop of pending.splice(0)) {
      drops.set([drop.x, drop.y, f.time, drop.strength], next * 4)
      next = (next + 1) % MAX
    }
    f.set('uDrops', drops)
    for (let i = 0; i < MAX; i++)
      if (drops[i * 4 + 3]! > 0 && f.time - drops[i * 4 + 2]! < 3) return true
    return false
  }

  const toShader = (): ShaderOptions => {
    const paper = options.paper ?? 'var(--background)'
    return {
      fragment: FRAGMENT,
      colors: { uPaper: paper },
      uniforms: { uAmp: options.amplitude ?? 1 },
      textures: { uPicture: options.src },
      animate: false,
      fallback: `${paper} url("${options.src}") center / cover no-repeat`,
      frame,
    }
  }

  const shader = createShader(root, toShader())

  const point = (event: PointerEvent) => {
    const canvas = shader.canvas
    if (!canvas || reduced.matches) return null
    const rect = canvas.getBoundingClientRect()
    const scale = canvas.width / Math.max(1, rect.width)
    return {
      x: (event.clientX - rect.left) * scale,
      y: (rect.bottom - event.clientY) * scale,
      scale,
    }
  }
  const drop = (at: { x: number; y: number }, strength: number) => {
    pending.push({ ...at, strength })
    lastX = at.x
    lastY = at.y
    lastDrop = performance.now()
    shader.render()
  }
  const down = (event: PointerEvent) => {
    const at = point(event)
    if (at) drop(at, 1)
  }
  const move = (event: PointerEvent) => {
    if (options.trail === false) return
    const at = point(event)
    // a soft drop every ~90ms, only if the pointer actually travelled
    if (
      at &&
      performance.now() - lastDrop > 90 &&
      Math.hypot(at.x - lastX, at.y - lastY) > 24 * at.scale
    )
      drop(at, 0.35)
  }
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', move)

  return {
    update(nextOptions: RippleImageOptions) {
      options = nextOptions
      shader.update(toShader())
    },
    destroy() {
      root.removeEventListener('pointerdown', down)
      root.removeEventListener('pointermove', move)
      shader.destroy()
    },
  }
}
