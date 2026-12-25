import type { ShaderHandle, ShaderOptions } from '../shader/shader.core'

export type NewsprintScreenOptions = {
  /** The photo. Same origin, or served with CORS. */
  src: string
  /** Distance between dots, in CSS pixels. Dots keep their size at any width. */
  pitch?: number
  /** The paper, any CSS colour. */
  paper?: string
  /** The ink of the dark dots, any CSS colour. */
  ink?: string
  /** The spot colour printed under the warm parts, any CSS colour. */
  red?: string
  /** Fraction of the device pixels to render. */
  resolution?: number
  /** The photo has loaded and the first frame is drawn. */
  onLoad?: (shader: ShaderHandle) => void
  onError?: ShaderOptions['onError']
}

const FRAGMENT = `
uniform sampler2D uPhoto;
uniform vec2 uPhotoSize;
uniform vec3 uPaper, uInk, uRed;
uniform float uPitch;
// Maps a pixel to the photo, cropped to cover the surface.
vec2 cover(vec2 frag) {
  float a = uResolution.x / uResolution.y;
  float b = uPhotoSize.x / uPhotoSize.y;
  return (frag / uResolution - 0.5) * vec2(min(1.0, a / b), min(1.0, b / a)) + 0.5;
}
void main() {
  if (uPhotoSize.x < 1.0) { fragColor = vec4(uPaper, 1.0); return; }
  // The pitch is in CSS pixels; pd is the same in device pixels.
  float pd = uPitch * uPixelRatio;
  mat2 a = mat2(0.866, 0.5, -0.5, 0.866);
  vec2 p = gl_FragCoord.xy / pd;
  vec2 t = a * p;
  vec3 sampleA = texture(uPhoto, cover(transpose(a) * (floor(t) + 0.5) * pd)).rgb;
  float l = dot(sampleA, vec3(0.24, 0.67, 0.09));
  float r = 0.68 * pow(1.0 - l, 1.65);
  float dots = 1.0 - smoothstep(r - 0.48 / pd, r + 0.48 / pd, length(fract(t) - 0.5));
  vec2 s = transpose(a) * p;
  float warm = smoothstep(0.0, 0.22, sampleA.r - sampleA.b);
  float spot = 1.0 - smoothstep(0.45 * warm, 0.45 * warm + 1.0 / pd, length(fract(s) - 0.5));
  fragColor = vec4(mix(mix(uPaper, uRed, spot), uInk, dots), 1.0);
}`

/** The Shader options behind NewsprintScreen, shared by the React and Svelte versions. */
export function newsprintScreenShader({
  src,
  pitch = 4,
  paper = '#fff5d6',
  ink = '#141f29',
  red = '#f53d14',
  resolution = 1,
  onLoad,
  onError,
}: NewsprintScreenOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uPaper: paper, uInk: ink, uRed: red },
    uniforms: { uPitch: Math.max(1, pitch) },
    textures: { uPhoto: src },
    animate: false,
    resolution,
    fallback: `${paper} center / cover no-repeat url(${JSON.stringify(src)})`,
    onLoad,
    onError,
  }
}
