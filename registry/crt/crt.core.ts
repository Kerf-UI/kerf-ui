import type { ShaderOptions } from '../shader/shader.core'

export type CrtOptions = {
  /** Image shown on the tube (same origin, or served with CORS). Without it the effect is laid over the children. */
  src?: string
  /** From 0 to 0.3: how much the glass bulges. */
  curvature?: number
  /** Height of one scanline in CSS pixels. */
  scanline?: number
  /** From 0 to 1: how dark the gaps between scanlines are. */
  scanlineStrength?: number
  /** From 0 to 0.2: brightness wobble per frame. Off under reduced motion. */
  flicker?: number
  /** Phosphor colour the picture is multiplied by, any CSS colour. */
  tint?: string
  /** The dark around and behind the tube, any CSS colour. */
  background?: string
}

const FRAGMENT = `
uniform float uCurve, uLine, uScan, uFlick;
uniform int uMode; // 0 overlay over children, 1 image
uniform vec3 uTint, uBg;
uniform sampler2D uPicture;
uniform vec2 uPictureSize;
float hash(float n){ return fract(sin(n * 91.345) * 47453.5453); }
vec3 sampleImg(vec2 uv){
  float s = max(uResolution.x / uPictureSize.x, uResolution.y / uPictureSize.y);
  return texture(uPicture, (uv * uResolution - 0.5 * uResolution) / (uPictureSize * s) + 0.5).rgb;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uResolution;
  // barrel distortion: push points outwards by the square of their distance from the centre
  vec2 c = uv * 2.0 - 1.0;
  c *= 1.0 + uCurve * dot(c, c) * vec2(0.8, 1.0);
  vec2 cu = c * 0.5 + 0.5;
  vec2 edge = smoothstep(0.0, 0.008, cu) * smoothstep(0.0, 0.008, 1.0 - cu);
  float inside = edge.x * edge.y;
  // scanlines follow the curved glass
  float y = cu.y * uResolution.y / uPixelRatio / uLine;
  float scan = mix(1.0, 0.5 + 0.5 * cos(6.2831853 * y), uScan);
  float fl = 1.0 - uFlick * hash(floor(uTime * 24.0));
  float roll = 1.0 + 0.05 * exp(-pow((fract(cu.y + uTime * 0.11) - 0.5) * 9.0, 2.0)) * step(0.0001, uFlick);
  float vig = pow(clamp(16.0 * cu.x * cu.y * (1.0 - cu.x) * (1.0 - cu.y), 0.0, 1.0), 0.25);
  float light = scan * fl * roll * vig;
  if (uMode == 0) {
    // overlay: darkness only, premultiplied alpha
    float a = clamp(1.0 - light * inside, 0.0, 1.0);
    fragColor = vec4(uBg * a, a);
    return;
  }
  vec3 col = uBg;
  if (uPictureSize.x > 0.0) {
    float ab = 0.0015 + uCurve * 0.006;
    vec2 dx = vec2(ab * (cu.x - 0.5) * 2.0, 0.0);
    col = vec3(sampleImg(cu + dx).r, sampleImg(cu).g, sampleImg(cu - dx).b) * uTint * light;
  }
  fragColor = vec4(mix(uBg, col, inside), 1.0);
}`

/** The Shader options behind Crt, shared by the React and Svelte versions. */
export function crtShader({
  src,
  curvature = 0.12,
  scanline = 3,
  scanlineStrength = 0.45,
  flicker = 0.04,
  tint = 'white',
  background = 'var(--background)',
}: CrtOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uTint: tint, uBg: background },
    uniforms: {
      uCurve: curvature,
      uLine: Math.max(1, scanline),
      uScan: scanlineStrength,
      uMode: src ? 1 : 0,
    },
    textures: { uPicture: src },
    overlay: !src,
    still: 0,
    fallback: src ? `${background} url("${src}") center / cover no-repeat` : undefined,
    // no flicker, and no rolling bar, under reduced motion
    frame: (f) => f.set('uFlick', f.reduced ? 0 : flicker),
  }
}
