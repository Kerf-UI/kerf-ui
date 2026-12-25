import type { ShaderOptions } from '../shader/shader.core'

export type HalftoneNoiseOptions = {
  /** Distance between dot centres, in CSS pixels. */
  spacing?: number
  /** Screen angle, in degrees. */
  angle?: number
  /** 1 is a slow drift. */
  speed?: number
  /** Size of the noise shapes; bigger is broader. */
  scale?: number
  /** From -1 to 1: smaller or bigger dots overall. */
  density?: number
  /** Dot colour, any CSS colour. */
  ink?: string
  /** Background colour, any CSS colour. */
  paper?: string
  /** Fraction of the device pixels to render. Dots need crisp edges, so 1. */
  resolution?: number
}

const FRAGMENT = `
uniform float uSpacing, uAngle, uScale, uDensity;
uniform vec3 uInk, uPaper;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 13.0; a *= 0.5; }
  return v;
}
void main(){
  float t = uTime;
  float cell = max(2.0, uSpacing * uPixelRatio);
  mat2 R = mat2(cos(uAngle), sin(uAngle), -sin(uAngle), cos(uAngle));
  // screen point in the rotated dot grid
  vec2 q = R * gl_FragCoord.xy / cell;
  vec2 id = floor(q), f = q - id - 0.5;
  // sample the field once per dot, at the dot's centre in screen space
  vec2 c = transpose(R) * ((id + 0.5) * cell);
  vec2 uv = c / uResolution.y * 2.5 / uScale;
  vec2 w = vec2(fbm(uv + vec2(0.0, t * 0.05)), fbm(uv + vec2(4.1, 2.3) - t * 0.04));
  float v = fbm(uv + w * 1.5 + vec2(t * 0.03, 0.0));
  v = clamp((v - 0.3) * 2.0 + uDensity * 0.4, 0.0, 1.0);
  // area-true radius: dot area follows the value; 0.6 just touches the neighbours
  float r = sqrt(v) * 0.6;
  float aa = 0.8 / cell;
  float m = 1.0 - smoothstep(r - aa, r + aa, length(f));
  fragColor = vec4(mix(uPaper, uInk, m * step(0.02, v)), 1.0);
}`

/** The Shader options behind HalftoneNoise, shared by the React and Svelte versions. */
export function halftoneNoiseShader({
  spacing = 9,
  angle = 45,
  speed = 1,
  scale = 1,
  density = 0,
  ink = 'var(--foreground)',
  paper = 'var(--background)',
  resolution = 1,
}: HalftoneNoiseOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uInk: ink, uPaper: paper },
    uniforms: {
      uSpacing: spacing,
      uAngle: (angle * Math.PI) / 180,
      uScale: scale,
      uDensity: density,
    },
    speed,
    still: 10,
    resolution,
    fallback: `radial-gradient(circle, ${ink} 28%, transparent 31%) 0 0 / ${spacing}px ${spacing}px, ${paper}`,
  }
}
