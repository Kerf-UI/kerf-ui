import { Shader } from '../shader'

// Rings that spread from the pointer, in the theme's colours.
const fragment = `
uniform vec3 uInk, uPaper;
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 m = (uPointer.xy - 0.5 * uResolution) / uResolution.y;
  vec2 c = mix(vec2(0.25 * sin(uTime * 0.3), 0.15 * cos(uTime * 0.4)), m, uPointer.z);
  float rings = 0.5 + 0.5 * sin(length(p - c) * 40.0 - uTime * 2.0);
  float line = smoothstep(0.75, 0.95, rings) * exp(-length(p - c) * 1.6);
  fragColor = vec4(mix(uPaper, uInk, line), 1.0);
}`

export default function ShaderDefault() {
  return (
    <Shader
      className="h-72 w-full rounded-lg border md:h-[500px]"
      fragment={fragment}
      colors={{ uInk: 'var(--primary)', uPaper: 'var(--background)' }}
      pointer
    />
  )
}
