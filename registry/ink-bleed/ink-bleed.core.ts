import { createShader, type ShaderFrame, type ShaderOptions } from '../shader/shader.core'

export type InkBleedOptions = {
  /** Seconds between drops that fall on their own; 0 turns them off. */
  interval?: number
  /** Scales every drop. */
  size?: number
  /** Seconds a drop stays before it has faded away. */
  life?: number
  /** Click, or focus and press Enter or Space, to drop ink. */
  interactive?: boolean
  /** 1 is the intended pace. */
  speed?: number
  /** Ink colour, any CSS colour. */
  color?: string
  /** Paper colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. */
  resolution?: number
}

const MAX = 8

const FRAGMENT = `
uniform vec3 uInk, uPaper;
uniform vec4 uDrops[${MAX}];
uniform float uLife;
float hash(vec2 p){ p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; }
  return v;
}
float drop(vec2 p, vec4 d){
  float age = uTime - d.z;
  if (age < 0.0 || d.w <= 0.0) return 0.0;
  // fast at first, then slower as the paper saturates
  float grow = 1.0 - exp(-age * 1.1);
  float r = d.w * (0.12 + 0.88 * grow);
  vec2 q = p - d.xy;
  // fibres run mostly one way, so the edge creeps further along them
  float fib = noise(vec2(q.x * 70.0, q.y * 9.0) + d.xy * 31.0) - 0.5;
  float rough = fbm(q * 7.0 / max(d.w, 0.05) + d.xy * 11.0) - 0.5;
  float dist = length(q * vec2(1.0, 1.08)) + rough * r * 0.55 + fib * 0.02 * grow;
  float aa = 1.5 / uResolution.y;
  float inside = 1.0 - smoothstep(r - aa, r + aa, dist);
  // pigment piles up where the wet front stops
  float rim = exp(-pow((r - dist) / (0.012 + 0.02 * r), 2.0)) * inside;
  float body = 0.62 + 0.25 * fbm(q * 4.0 + d.xy * 5.0) + 0.15 * exp(-age * 0.8);
  float fade = 1.0 - smoothstep(uLife * 0.55, uLife, age);
  return clamp(inside * body + rim * 0.5, 0.0, 1.0) * fade;
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float keep = 1.0;
  for (int i = 0; i < ${MAX}; i++) keep *= 1.0 - drop(p, uDrops[i]);
  float ink = 1.0 - keep;
  // a little tooth in the paper itself
  float tooth = (noise(gl_FragCoord.xy / uPixelRatio * vec2(0.9, 0.25)) - 0.5) * 0.05;
  vec3 c = mix(uPaper, uInk, clamp(ink + tooth * (1.0 - ink), 0.0, 1.0));
  fragColor = vec4(c, 1.0);
}`

/**
 * Drops of ink soaking into paper. Drops live in a ring buffer uniform, stamped
 * with the shader's clock: three are already on the paper, more fall on their
 * own every `interval`, and a click, Enter or Space adds one.
 */
export function createInkBleed(root: HTMLElement, initial: InkBleedOptions) {
  let options = initial
  // x, y (centred, height = 1), start time, radius; radius 0 means empty
  const drops = new Float32Array(MAX * 4)
  const pending: { x?: number; y?: number }[] = []
  let next = 0
  let lastAuto: number | null = null
  let seeded = false

  const add = (f: ShaderFrame, x: number, y: number, age: number) => {
    const r = (0.1 + Math.random() * 0.16) * (options.size ?? 1)
    drops.set([x, y, f.time - age, r], next * 4)
    next = (next + 1) % MAX
  }
  const randomDrop = (f: ShaderFrame, age = 0) =>
    add(f, (Math.random() - 0.5) * (f.width / f.height) * 0.8, (Math.random() - 0.5) * 0.7, age)

  const frame = (f: ShaderFrame) => {
    if (!seeded) {
      seeded = true
      // a few drops already on the paper when it first appears
      for (let i = 0; i < 3; i++) randomDrop(f, f.reduced ? 6 : (3 - i) * 1.6 - 1.6)
      lastAuto = f.time
    }
    const interval = options.interval ?? 1.8
    if (!f.reduced && interval > 0 && f.time - lastAuto! > interval) {
      lastAuto = f.time
      randomDrop(f)
    }
    for (const drop of pending.splice(0)) {
      const age = f.reduced ? 6 : 0
      if (drop.x === undefined || drop.y === undefined) randomDrop(f, age)
      else add(f, drop.x, drop.y, age)
    }
    f.set('uDrops', drops)
  }

  const toShader = (): ShaderOptions => {
    const color = options.color ?? 'var(--foreground)'
    const background = options.background ?? 'var(--background)'
    return {
      fragment: FRAGMENT,
      colors: { uInk: color, uPaper: background },
      uniforms: { uLife: Math.max(1, options.life ?? 10) },
      speed: options.speed ?? 1,
      still: 20,
      resolution: options.resolution ?? 0.5,
      fallback: `radial-gradient(closest-side at 35% 45%, ${color} 0 70%, transparent 72%) 0 0 / 60% 80% no-repeat, radial-gradient(closest-side at 70% 60%, color-mix(in srgb, ${color} 70%, transparent) 0 60%, transparent 62%), ${background}`,
      frame,
    }
  }

  const shader = createShader(root, toShader())

  const click = (event: PointerEvent) => {
    if (options.interactive === false) return
    const rect = root.getBoundingClientRect()
    pending.push({
      x: (event.clientX - rect.left - rect.width / 2) / rect.height,
      y: (rect.height / 2 - (event.clientY - rect.top)) / rect.height,
    })
    shader.render()
  }
  const key = (event: KeyboardEvent) => {
    if (options.interactive === false || event.target !== root) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    pending.push({})
    shader.render()
  }
  root.addEventListener('pointerdown', click)
  root.addEventListener('keydown', key)

  return {
    update(nextOptions: InkBleedOptions) {
      options = nextOptions
      shader.update(toShader())
    },
    destroy() {
      root.removeEventListener('pointerdown', click)
      root.removeEventListener('keydown', key)
      shader.destroy()
    },
  }
}
