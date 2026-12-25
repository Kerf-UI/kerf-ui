import type { ShaderOptions } from '../shader/shader.core'

export type CurlSmokeOptions = {
  /** How many columns of smoke, from 1 to 4. */
  plumes?: number
  /** Strength of the curling. */
  swirl?: number
  /** 1 is the intended pace. */
  speed?: number
  /** Foreground colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. Smoke is soft, so 0.5 looks the same as 1 for a quarter of the work. */
  resolution?: number
  /** Stirs an eddy around the pointer. */
  interactive?: boolean
}

const FRAGMENT = `
uniform vec3 uFg, uBg;
uniform float uSwirl;
uniform int uPlumes;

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
// curl of a scalar noise potential: a velocity field with no sinks or sources
vec2 curl(vec2 p){
  float e = 0.03;
  float a = noise(p + vec2(0.0, e)), b = noise(p - vec2(0.0, e));
  float c = noise(p + vec2(e, 0.0)), d = noise(p - vec2(e, 0.0));
  return vec2(a - b, d - c) / (2.0 * e);
}
void main(){
  vec2 p = (gl_FragCoord.xy - vec2(0.5 * uResolution.x, 0.0)) / uResolution.y;
  vec2 q = p;
  if (uPointer.z > 0.01){
    vec2 c = (uPointer.xy - vec2(0.5 * uResolution.x, 0.0)) / uResolution.y;
    vec2 r = q - c;
    float a = 2.2 * uPointer.z * exp(-dot(r, r) / 0.02);
    q = c + mat2(cos(a), sin(a), -sin(a), cos(a)) * r;
  }
  // walk a few steps back along the field: cheap advection
  for (int i = 0; i < 5; i++) q -= curl(q * 2.2 + vec2(0.0, -uTime * 0.12)) * 0.04 * uSwirl;
  float dens = 0.0;
  for (int i = 0; i < 4; i++){
    if (i >= uPlumes) break;
    float fi = float(i);
    float x0 = (fi + 0.5) / float(uPlumes) - 0.5;
    x0 = x0 * uResolution.x / uResolution.y * 0.8 + 0.06 * sin(uTime * 0.3 + fi * 2.0 + q.y * 3.0);
    float wid = 0.05 + 0.32 * q.y;
    float col = exp(-pow((q.x - x0) / wid, 2.0));
    dens += col * smoothstep(-0.05, 0.12, q.y) * smoothstep(1.25, 0.25, q.y);
  }
  float n = fbm(q * vec2(3.0, 2.2) - vec2(0.0, uTime * 0.35));
  float v = smoothstep(0.28, 0.75, n) * dens;
  v = 1.0 - exp(-v * 3.2);
  fragColor = vec4(mix(uBg, uFg, clamp(v * 0.9, 0.0, 1.0)), 1.0);
}`

/** The Shader options behind CurlSmoke, shared by the React and Svelte versions. */
export function curlSmokeShader({
  plumes = 2,
  swirl = 1,
  speed = 1,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 0.5,
  interactive = true,
}: CurlSmokeOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFg: color, uBg: background },
    uniforms: { uPlumes: Math.max(1, Math.min(4, Math.round(plumes))), uSwirl: swirl },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `radial-gradient(30% 70% at 50% 100%, color-mix(in srgb, ${color} 30%, transparent), transparent), ${background}`,
  }
}
