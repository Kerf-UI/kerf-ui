import type { ShaderOptions } from '../shader/shader.core'

export type MeshGradientOptions = {
  /** Two to four colours, any CSS colour; the gradient flows between them. */
  colors?: string[]
  /** 1 is a slow drift. */
  speed?: number
  /** How much the noise bends the gradient; 0 is a plain blend. */
  warp?: number
  /** Film grain, from 0 to 0.2. */
  grain?: number
  /** Fraction of the device pixels to render. The gradient is soft, so 0.5 looks the same for a quarter of the work. */
  resolution?: number
}

const FRAGMENT = `
uniform vec3 uColor0, uColor1, uColor2, uColor3;
uniform float uWarp, uGrain;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + 11.0; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float s = uTime * 0.08;
  // Domain warp: two noise fields push the sample point around.
  vec2 q = vec2(fbm(p * 1.3 + vec2(0.0, s)), fbm(p * 1.3 + vec2(5.2, 1.3) - s));
  vec2 w = p + uWarp * 0.6 * (q - 0.5);
  // Four control points on slow Lissajous paths, blended by inverse distance.
  vec3 cols[4] = vec3[4](uColor0, uColor1, uColor2, uColor3);
  vec2 pts[4] = vec2[4](
    vec2(-0.45, 0.30) + 0.25 * vec2(sin(s * 1.3), cos(s * 1.1)),
    vec2(0.50, 0.25) + 0.25 * vec2(cos(s * 0.9), sin(s * 1.4)),
    vec2(-0.35, -0.35) + 0.25 * vec2(sin(s * 1.2 + 2.0), cos(s * 0.8)),
    vec2(0.40, -0.30) + 0.25 * vec2(cos(s * 1.1 + 1.0), sin(s * 1.0 + 3.0)));
  vec3 c = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 d = w - pts[i];
    float k = 1.0 / pow(dot(d, d) + 0.015, 1.6);
    c += cols[i] * k;
    total += k;
  }
  c /= total;
  // Grain, redrawn 24 times a second.
  c += (hash(gl_FragCoord.xy + floor(uTime * 24.0) * 7.31) - 0.5) * uGrain;
  fragColor = vec4(c, 1.0);
}`

/** The Shader options behind MeshGradient, shared by the React and Svelte versions. */
export function meshGradientShader({
  colors = ['var(--background)', 'var(--muted)', 'var(--primary)', 'var(--foreground)'],
  speed = 1,
  warp = 1,
  grain = 0.06,
  resolution = 0.5,
}: MeshGradientOptions): ShaderOptions {
  const list = colors.length ? [...colors] : ['currentColor']
  while (list.length < 4) list.push(list[list.length - 1]!)
  return {
    fragment: FRAGMENT,
    colors: { uColor0: list[0]!, uColor1: list[1]!, uColor2: list[2]!, uColor3: list[3]! },
    uniforms: { uWarp: warp, uGrain: grain },
    speed,
    still: 12,
    resolution,
    fallback: `linear-gradient(135deg, ${list[0]}, ${list[1]} 35%, ${list[2]} 70%, ${list[3]})`,
  }
}
