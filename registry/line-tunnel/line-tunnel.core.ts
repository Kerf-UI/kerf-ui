import type { ShaderOptions } from '../shader/shader.core'

export type LineTunnelOptions = {
  /** How closely the rings are packed. */
  rings?: number
  /** Number of rails running down the tunnel. 0 draws rings only. */
  spokes?: number
  /** How much the rails corkscrew. */
  twist?: number
  /** Line thickness, in CSS pixels. */
  lineWidth?: number
  /** 1 is the intended pace. */
  speed?: number
  /** Foreground colour, any CSS colour. */
  color?: string
  /** Background colour, any CSS colour. */
  background?: string
  /** Fraction of the device pixels to render. The lines are thin, so keep it at 1. */
  resolution?: number
  /** The far end of the tunnel leans toward the pointer. */
  interactive?: boolean
}

const FRAGMENT = `
uniform vec3 uFg, uBg;
uniform float uRings, uSpokes, uTwist, uLw;


// lines of constant pixel width; fw is how much v changes per pixel
float lines(float v, float fw){
  float f = abs(fract(v + 0.5) - 0.5);
  float hw = 0.5 * uLw * uPixelRatio * fw;
  return (1.0 - smoothstep(hw, hw + fw, f)) * clamp(1.4 - fw * 3.0, 0.0, 1.0);
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 c = 0.1 * vec2(sin(uTime * 0.27), cos(uTime * 0.21));
  c = mix(c, (uPointer.xy - 0.5 * uResolution) / uResolution.y * 0.6, uPointer.z);
  // the far end leans, the near end stays put
  vec2 q = p - c * exp(-length(p) * 2.5);
  float r = max(length(q), 1e-4), a = atan(q.y, q.x);
  float px = 1.0 / uResolution.y;
  float z = 0.32 / r;
  float k = uRings * 2.0;
  float ring = lines(z * k + uTime * 0.8, k * 0.32 / (r * r) * px);
  float sv = a / 6.28318 * uSpokes + uTwist * sin(z * 0.5 - uTime * 0.3);
  float spoke = uSpokes > 0.5 ? lines(sv, uSpokes / (6.28318 * r) * px + abs(uTwist) * 0.5 * 0.16 / (r * r) * px) : 0.0;
  float fog = smoothstep(0.01, 0.3, r);
  float v = max(ring, spoke * 0.6) * fog;
  fragColor = vec4(mix(uBg, uFg, v), 1.0);
}`

/** The Shader options behind LineTunnel, shared by the React and Svelte versions. */
export function lineTunnelShader({
  rings = 1,
  spokes = 18,
  twist = 0.4,
  lineWidth = 1,
  speed = 1,
  color = 'var(--foreground)',
  background = 'var(--background)',
  resolution = 1,
  interactive = true,
}: LineTunnelOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uFg: color, uBg: background },
    uniforms: {
      uRings: Math.max(0.1, rings),
      uSpokes: Math.max(0, Math.round(spokes)),
      uTwist: twist,
      uLw: lineWidth,
    },
    speed,
    still: 20,
    resolution,
    pointer: interactive,
    fallback: `repeating-radial-gradient(circle at 50% 50%, transparent 0 18px, color-mix(in srgb, ${color} 40%, transparent) 18px 19px), ${background}`,
  }
}
