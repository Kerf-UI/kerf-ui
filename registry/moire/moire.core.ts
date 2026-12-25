import type { ShaderOptions } from '../shader/shader.core'

export type MoireOptions = {
  /** Rings over rings, lines over lines, or rings over lines. */
  pattern?: 'rings' | 'lines' | 'mixed'
  /** Distance between lines, in CSS pixels. At least 2. */
  spacing?: number
  /** How much of each period is line, from 0.05 to 0.95. */
  weight?: number
  /** 1 is the intended pace. */
  speed?: number
  /** Foreground colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. The effect lives in the finest lines, so keep it at 1. */
  resolution?: number
  /** The second screen's centre follows the pointer. */
  interactive?: boolean
}

const FRAGMENT = `
uniform vec3 uFg, uBg;
uniform float uSpacing, uWeight;
uniform int uMode;


// coverage of a line screen; v is measured in periods
float screen(float v){
  float f = abs(fract(v) - 0.5) * 2.0;
  float aa = fwidth(v) * 2.0;
  return 1.0 - smoothstep(uWeight - aa, uWeight + aa, f);
}
void main(){
  vec2 p = gl_FragCoord.xy / uPixelRatio;            // CSS pixels
  vec2 size = uResolution / uPixelRatio;
  vec2 c = 0.5 * size;
  float m = min(size.x, size.y);
  vec2 a = c + vec2(-0.16, 0.04) * m;
  vec2 drift = c + vec2(0.16 + 0.12 * sin(uTime * 0.21), -0.04 + 0.1 * sin(uTime * 0.17 + 1.3)) * m;
  vec2 b = mix(drift, uPointer.xy / uPixelRatio, uPointer.z);
  float th = 0.045 * sin(uTime * 0.16) + 0.02;
  vec2 dir = vec2(cos(th), sin(th));
  float A, B;
  if (uMode == 1){
    A = screen(p.x / uSpacing);
    B = screen(dot(p - b, dir) / (uSpacing * (1.0 + 0.025 * sin(uTime * 0.11))));
  } else if (uMode == 2){
    A = screen(dot(p - c, dir) / uSpacing);
    B = screen(length(p - b) / uSpacing);
  } else {
    A = screen(length(p - a) / uSpacing);
    B = screen(length(p - b) / uSpacing);
  }
  // two transparencies: light only gets through where neither screen has ink
  float cov = 1.0 - (1.0 - A) * (1.0 - B);
  fragColor = vec4(mix(uBg, uFg, cov), 1.0);
}`

/** The Shader options behind Moire, shared by the React and Svelte versions. */
export function moireShader({
  pattern = 'rings',
  spacing = 7,
  weight = 0.5,
  speed = 1,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 1,
  interactive = true,
}: MoireOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFg: color, uBg: background },
    uniforms: {
      uSpacing: Math.max(2, spacing),
      uWeight: Math.min(0.95, Math.max(0.05, weight)),
      uMode: pattern === 'lines' ? 1 : pattern === 'mixed' ? 2 : 0,
    },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `repeating-radial-gradient(circle at 40% 50%, ${color} 0 3px, transparent 3px 7px), repeating-radial-gradient(circle at 60% 50%, ${color} 0 3px, transparent 3px 7px), ${background}`,
  }
}
