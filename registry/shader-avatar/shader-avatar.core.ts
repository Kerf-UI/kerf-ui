import { createShader, type ShaderOptions } from '../shader/shader.core'

export type ShaderAvatarPalette = 'seed' | 'kerf'

export type ShaderAvatarOptions = {
  /** Seeds the three colours: the same string always gives the same orb. */
  seed: string
  /** `seed` draws a muted palette from the seed. `kerf` is the theme's red and warm neutrals, the same for everyone. */
  palette: ShaderAvatarPalette
}

/** The time the swirl starts at, and the one it holds under reduced motion. */
const START = 6

const FRAGMENT = `
uniform float uPhase, uHover;
uniform vec3 uColor0, uColor1, uColor2;
float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hs(i), hs(i + vec2(1, 0)), u.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.57;
  for (int i = 0; i < 3; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return s;
}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float d = length(p);
  // The orb is clipped round by CSS: nothing outside the circle is worth shading.
  if (d > 0.5) { fragColor = vec4(0.0); return; }
  float tt = uPhase * 0.08;
  // The centre turns further than the rim, which is the swirl.
  float ang = (0.62 - d) * (1.3 + 0.5 * sin(tt * 2.3)) * (1.0 + 0.6 * uHover);
  float s = sin(ang), c = cos(ang);
  vec2 q = mat2(c, -s, s, c) * p;
  float f1 = fbm(q * 2.2 + vec2(tt, -tt * 0.7));
  float f2 = fbm(q * 1.6 - vec2(tt * 0.6, tt) + 4.0);
  vec3 col = mix(uColor0, uColor1, smoothstep(0.3, 0.75, f1));
  col = mix(col, uColor2, smoothstep(0.45, 0.85, f2) * 0.85);
  // A lit sphere: soft diffuse, a small highlight, a slightly darker rim.
  vec3 n = vec3(p * 2.0, sqrt(max(0.0, 1.0 - 4.0 * d * d)));
  vec3 L = normalize(vec3(-0.45, 0.55, 0.7));
  col *= 0.72 + 0.38 * clamp(dot(n, L), 0.0, 1.0);
  col += pow(max(dot(reflect(-L, n), vec3(0, 0, 1)), 0.0), 18.0) * (0.16 + 0.08 * uHover);
  col *= 1.0 - smoothstep(0.36, 0.5, d) * 0.22;
  fragColor = vec4(col, 1.0);
}`

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Three muted tones around one hue: deep, middle and pale. */
function palette(seed: string) {
  const n = hash(seed)
  const hue = n % 360
  const drift = 18 + ((n >>> 9) % 22)
  return [
    `hsl(${hue}, 24%, 24%)`,
    `hsl(${(hue + drift) % 360}, 30%, 50%)`,
    `hsl(${(hue + 360 - drift) % 360}, 20%, 80%)`,
  ] as const
}

/**
 * Kerf's orb: the red between its own shade and a warm grey, so it follows the light or dark
 * theme. Read from the theme by the engine, which repaints on a switch.
 */
const KERF = {
  deep: 'color-mix(in oklab, var(--primary) 52%, black)',
  middle: 'var(--primary)',
  pale: 'var(--muted-foreground)',
} as const

/** First and last initial, upper case. */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return (
    (parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1]![0] : '')
  ).toUpperCase()
}

/**
 * Runs the orb on the Shader engine inside `root` (a positioned, clipped
 * element), and speeds the swirl up while the pointer is over it.
 */
export function createShaderAvatar(root: HTMLElement, initial: ShaderAvatarOptions) {
  let hover = 0
  let target = 0
  let phase = START
  let last: number | undefined

  const build = ({ seed, palette: kind }: ShaderAvatarOptions): ShaderOptions => {
    const [deep, middle, pale] =
      kind === 'kerf' ? [KERF.deep, KERF.middle, KERF.pale] : palette(seed)
    return {
      fragment: FRAGMENT,
      colors: { uColor0: deep, uColor1: middle, uColor2: pale },
      uniforms: { uPhase: phase, uHover: hover },
      still: START,
      // The swirl is soft: past 1.5 device pixels per sample on a dense screen is wasted work.
      resolution: Math.min(1, 1.5 / Math.max(1, window.devicePixelRatio || 1)),
      fallback: `radial-gradient(circle at 34% 30%, ${pale}, ${middle} 46%, ${deep} 100%)`,
      // The swirl runs on its own clock, so that hovering speeds it up without a jump.
      frame: ({ time, set }) => {
        const dt = last === undefined ? 0 : Math.min(0.05, Math.max(0, time - last))
        last = time
        hover += (target - hover) * (1 - Math.exp(-dt * 5))
        phase += dt * (1 + 2.2 * hover)
        set('uHover', hover)
        set('uPhase', phase)
        return Math.abs(target - hover) > 0.001
      },
    }
  }

  const shader = createShader(root, build(initial))
  const enter = () => {
    target = 1
    shader.render()
  }
  const leave = () => {
    target = 0
    shader.render()
  }
  root.addEventListener('pointerenter', enter)
  root.addEventListener('pointerleave', leave)

  return {
    update(next: ShaderAvatarOptions) {
      shader.update(build(next))
    },
    destroy() {
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointerleave', leave)
      shader.destroy()
    },
  }
}
