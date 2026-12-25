import type { ShaderOptions } from '../shader/shader.core'

export type DitherSphereOptions = {
  /** Size of one dither dot, in CSS pixels. */
  pixel?: number
  /** Sphere radius as a fraction of the height. */
  size?: number
  /** How much surface pattern shows on the sphere, from 0 to 1. */
  texture?: number
  /** 1 is the intended pace. */
  speed?: number
  /** Foreground colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. Dots are already coarse, so 1 costs little. */
  resolution?: number
  /** The light follows the pointer. */
  interactive?: boolean
}

const FRAGMENT = `
uniform vec3 uFg, uBg;
uniform float uPixel, uSize, uRough;


// recursive ordered-dither threshold, 8 x 8
float bayer2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a){ return bayer4(0.5 * a) * 0.25 + bayer2(a); }
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
void main(){
  float cs = uPixel * uPixelRatio;
  vec2 cell = floor(gl_FragCoord.xy / cs);
  vec2 p = ((cell + 0.5) * cs - 0.5 * uResolution) / uResolution.y;
  vec2 lp = mix(vec2(cos(uTime * 0.5), sin(uTime * 0.37)) * 0.5, (uPointer.xy - 0.5 * uResolution) / uResolution.y, uPointer.z);
  vec3 L = normalize(vec3(lp * 2.2, 0.6));
  float v = 0.0;
  float d2 = dot(p, p);
  if (d2 < uSize * uSize){
    vec3 n = vec3(p, sqrt(uSize * uSize - d2)) / uSize;
    float ca = cos(uTime * 0.15), sa = sin(uTime * 0.15);
    vec3 nr = vec3(ca * n.x + sa * n.z, n.y, -sa * n.x + ca * n.z);
    float pat = n3(nr * 3.5) * 0.6 + n3(nr * 9.0) * 0.4;
    float alb = 1.0 - uRough * (0.6 * pat + 0.4 * smoothstep(0.4, 0.6, n3(nr * 2.0 + 4.0)));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 24.0);
    v = diff * alb + spec * 0.45 + 0.025;
  }
  v = pow(clamp(v, 0.0, 1.0), 0.8);
  float on = step(bayer8(cell) + 0.5 / 64.0, v);
  fragColor = vec4(mix(uBg, uFg, on), 1.0);
}`

/** The Shader options behind DitherSphere, shared by the React and Svelte versions. */
export function ditherSphereShader({
  pixel = 3,
  size = 0.36,
  texture = 0.3,
  speed = 1,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 1,
  interactive = true,
}: DitherSphereOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFg: color, uBg: background },
    uniforms: { uPixel: Math.max(1, pixel), uSize: size, uRough: texture },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `radial-gradient(circle at 42% 40%, ${color} 0 4%, color-mix(in srgb, ${color} 55%, ${background}) 18%, ${background} 36%, transparent 36.2%), ${background}`,
  }
}
