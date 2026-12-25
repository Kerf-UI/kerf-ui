import type { ShaderOptions } from '../shader/shader.core'

export type LiquidMetalOptions = {
  /** 1 is a slow pour. */
  speed?: number
  /** Size of the ripples; bigger is broader. */
  scale?: number
  /** Brightest reflection, any CSS colour. */
  light?: string
  /** Darkest reflection, any CSS colour. */
  shadow?: string
  /** Bend the metal around the pointer. */
  interactive?: boolean
  /** Fraction of the device pixels to render. 0.5 keeps it smooth on a laptop. */
  resolution?: number
}

const FRAGMENT = `
uniform vec3 uLight, uShadow;
uniform float uScale;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){ v += a * noise(p); p = p * 2.03 + 7.0; a *= 0.45; }
  return v;
}
float height(vec2 p){
  float t = uTime;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.12)), fbm(p + vec2(3.1, 1.7) - t * 0.09));
  return fbm(p * 0.8 + 1.7 * q + vec2(t * 0.05, 0.0));
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 mouse = (uPointer.xy - 0.5 * uResolution) / uResolution.y;
  // the pointer twists the surface around itself
  vec2 d = p - mouse;
  float k = uPointer.z * exp(-dot(d, d) / 0.035);
  float a = k * 2.4;
  p = mouse + mat2(cos(a), -sin(a), sin(a), cos(a)) * d * (1.0 - 0.25 * k);
  vec2 sp = p * 1.3 / uScale;
  float e = 0.015;
  float h0 = height(sp), hx = height(sp + vec2(e, 0.0)), hy = height(sp + vec2(0.0, e));
  vec3 n = normalize(vec3(h0 - hx, h0 - hy, e * 1.1));
  vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);
  // a studio environment: bright sky, hard horizon, dark floor, one soft highlight band
  float y = r.y + 0.12 * sin(r.x * 3.0);
  float env = mix(0.06, 0.82, smoothstep(-0.1, 0.18, y));
  env += 0.4 * exp(-pow((y - 0.45) * 7.0, 2.0));
  env -= 0.3 * exp(-pow((y + 0.35) * 5.0, 2.0));
  env += 0.25 * pow(1.0 - n.z, 3.0);
  fragColor = vec4(mix(uShadow, uLight, clamp(env, 0.0, 1.0)), 1.0);
}`

/** The Shader options behind LiquidMetal, shared by the React and Svelte versions. */
export function liquidMetalShader({
  speed = 1,
  scale = 1,
  light = 'var(--foreground)',
  shadow = 'var(--background)',
  interactive = true,
  resolution = 0.5,
}: LiquidMetalOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uLight: light, uShadow: shadow },
    uniforms: { uScale: scale },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `linear-gradient(170deg, ${shadow} 0%, ${light} 38%, ${shadow} 52%, var(--muted-foreground) 70%, ${light} 86%, ${shadow} 100%)`,
  }
}
