import type { ShaderHandle, ShaderOptions } from '../shader/shader.core'

export type SunPrintOptions = {
  /** The photo. Same origin, or served with CORS. */
  src: string
  /** How long the print is exposed, from 0 to 100. More exposure bleaches the paper. */
  exposure?: number
  /** The bare paper, any CSS colour. */
  paper?: string
  /** The deepest blue of the print, any CSS colour. */
  shadow?: string
  /** The light blue of the mid-tones, any CSS colour. */
  highlight?: string
  /** Fraction of the device pixels to render. */
  resolution?: number
  /** The photo has loaded and the first frame is drawn. */
  onLoad?: (shader: ShaderHandle) => void
  onError?: ShaderOptions['onError']
}

const FRAGMENT = `
uniform sampler2D uPhoto;
uniform vec2 uPhotoSize;
uniform vec3 uPaper, uShadow, uHighlight;
uniform float uAmount;
// Maps a pixel to the photo, cropped to cover the surface.
vec2 cover(vec2 frag) {
  float a = uResolution.x / uResolution.y;
  float b = uPhotoSize.x / uPhotoSize.y;
  return (frag / uResolution - 0.5) * vec2(min(1.0, a / b), min(1.0, b / a)) + 0.5;
}
void main() {
  if (uPhotoSize.x < 1.0) { fragColor = vec4(uPaper, 1.0); return; }
  vec2 uv = cover(gl_FragCoord.xy);
  float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.98, 78.23))) * 43758.54);
  float l = dot(texture(uPhoto, uv).rgb, vec3(0.32, 0.52, 0.16));
  float ink = smoothstep(0.06, 0.86, l + 0.52 - uAmount + 0.085 * (grain - 0.5));
  vec3 dye = mix(uShadow, uHighlight, smoothstep(0.0, 0.62, ink));
  fragColor = vec4(mix(dye, uPaper, pow(ink, 1.45)) + 0.045 * (grain - 0.5), 1.0);
}`

/** The Shader options behind SunPrint, shared by the React and Svelte versions. */
export function sunPrintShader({
  src,
  exposure = 53,
  paper = '#fcf7de',
  shadow = '#04124a',
  highlight = '#114dc7',
  resolution = 1,
  onLoad,
  onError,
}: SunPrintOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uPaper: paper, uShadow: shadow, uHighlight: highlight },
    uniforms: { uAmount: exposure / 100 },
    textures: { uPhoto: src },
    animate: false,
    resolution,
    fallback: `${paper} center / cover no-repeat url(${JSON.stringify(src)})`,
    onLoad,
    onError,
  }
}
