import type { ShaderOptions } from '../shader/shader.core'

export type MetaballsOptions = {
  /** How many drifting balls, from 2 to 8. */
  count?: number
  /** How far apart balls start to melt together. */
  blend?: number
  /** Posterise the shading into this many tones. 0 keeps it smooth. */
  bands?: number
  /** 1 is the intended pace. */
  speed?: number
  /** Foreground colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. The shading is soft, so 0.5 looks the same as 1 for a quarter of the work. */
  resolution?: number
  /** Adds a ball that follows the pointer. */
  interactive?: boolean
}

const FRAGMENT = `
uniform vec3 uFg, uBg;
uniform float uBlend, uBands;
uniform int uCount;


vec3 pw;
float pz;
vec3 ball(int i){
  float fi = float(i);
  return vec3(
    sin(uTime * (0.31 + 0.07 * fi) + fi * 1.9) * 0.85,
    sin(uTime * (0.23 + 0.05 * fi) + fi * 2.7) * 0.5,
    sin(uTime * (0.19 + 0.04 * fi) + fi * 0.8) * 0.4);
}
float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float map(vec3 p){
  float d = 1e3;
  for (int i = 0; i < 8; i++){
    if (i >= uCount) break;
    float r = 0.26 + 0.08 * sin(float(i) * 3.1);
    d = smin(d, length(p - ball(i)) - r, uBlend);
  }
  if (pz > 0.01) d = smin(d, length(p - pw) - 0.24 * pz, uBlend);
  return d;
}
vec3 normal(vec3 p){
  vec2 e = vec2(0.002, -0.002);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  pz = uPointer.z;
  pw = vec3((uPointer.xy - 0.5 * uResolution) / uResolution.y * 1.8, 0.3);
  vec3 ro = vec3(0.0, 0.0, 3.0);
  vec3 rd = normalize(vec3(p, -1.5));
  float d = 0.0;
  bool hit = false;
  for (int i = 0; i < 64; i++){
    float s = map(ro + rd * d);
    if (s < 0.001){ hit = true; break; }
    d += s;
    if (d > 6.0) break;
  }
  vec3 c = uBg;
  if (hit){
    vec3 n = normal(ro + rd * d);
    vec3 L = normalize(vec3(-0.5, 0.7, 0.6));
    float diff = max(dot(n, L), 0.0);
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    float spec = pow(max(dot(reflect(rd, n), L), 0.0), 30.0);
    float v = 0.07 + 0.7 * diff + 0.16 * rim + 0.22 * spec;
    if (uBands > 0.5) v = floor(clamp(v, 0.0, 0.999) * uBands) / max(uBands - 1.0, 1.0);
    c = mix(uBg, uFg, clamp(v, 0.0, 1.0));
  }
  fragColor = vec4(c, 1.0);
}`

/** The Shader options behind Metaballs, shared by the React and Svelte versions. */
export function metaballsShader({
  count = 6,
  blend = 0.35,
  bands = 0,
  speed = 1,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 0.5,
  interactive = true,
}: MetaballsOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFg: color, uBg: background },
    uniforms: {
      uCount: Math.max(2, Math.min(8, Math.round(count))),
      uBlend: Math.max(0.01, blend),
      uBands: Math.max(0, Math.round(bands)),
    },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `radial-gradient(circle at 38% 45%, ${color} 0 12%, transparent 12.5%), radial-gradient(circle at 58% 55%, color-mix(in srgb, ${color} 70%, transparent) 0 9%, transparent 9.5%), ${background}`,
  }
}
