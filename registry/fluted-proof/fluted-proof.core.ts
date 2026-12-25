import { createShader, type ShaderHandle, type ShaderOptions } from '../shader/shader.core'

export type FlutedProofOptions = {
  /** The photo. Same origin, or served with CORS. */
  src: string
  /** The viewing angle in degrees, from -50 to 50. It slides the glints and bends the photo behind the flutes. */
  angle?: number
  /** Shown until the photo has loaded, any CSS colour. */
  ground?: string
  /** Called with a new angle while the visitor drags sideways on the surface. Giving it turns dragging on. */
  onAngleChange?: (angle: number) => void
  /** Fraction of the device pixels to render. */
  resolution?: number
  /** The photo has loaded and the first frame is drawn. */
  onLoad?: (shader: ShaderHandle) => void
  onError?: ShaderOptions['onError']
}

const FRAGMENT = `
uniform sampler2D uPhoto;
uniform vec2 uPhotoSize;
uniform vec3 uGround;
uniform float uAmount;
// Maps a pixel to the photo, cropped to cover the surface.
vec2 cover(vec2 frag) {
  float a = uResolution.x / uResolution.y;
  float b = uPhotoSize.x / uPhotoSize.y;
  return (frag / uResolution - 0.5) * vec2(min(1.0, a / b), min(1.0, b / a)) + 0.5;
}
void main() {
  if (uPhotoSize.x < 1.0) { fragColor = vec4(uGround, 1.0); return; }
  vec2 uv = cover(gl_FragCoord.xy);
  float x = uv.x * 22.0;
  float phase = fract(x) - 0.5;
  float slope = sin(phase * 3.14159);
  float bend = 0.026 * slope + 0.09 * (uAmount - 0.5) * (1.0 - slope * slope);
  vec2 q = vec2(uv.x - bend, uv.y + 0.008 * slope);
  float edge = pow(abs(slope), 12.0);
  vec3 glass = vec3(
    texture(uPhoto, q + vec2(0.003 * edge, 0.0)).r,
    texture(uPhoto, q).g,
    texture(uPhoto, q - vec2(0.004 * edge, 0.0)).b);
  float shine = pow(max(0.0, 1.0 - abs(phase - (uAmount - 0.5) * 0.7)), 32.0);
  fragColor = vec4(glass * (1.0 - edge * 0.24) + vec3(0.29, 0.26, 0.23) * shine + 0.08 * edge, 1.0);
}`

/** The Shader options behind FlutedProof, shared by both versions. */
export function flutedProofShader({
  src,
  angle = -12,
  ground = 'var(--muted)',
  resolution = 1,
  onLoad,
  onError,
}: FlutedProofOptions): ShaderOptions {
  return {
    fragment: FRAGMENT,
    colors: { uGround: ground },
    uniforms: { uAmount: (Math.min(50, Math.max(-50, angle)) + 50) / 100 },
    textures: { uPhoto: src },
    animate: false,
    resolution,
    fallback: `${ground} center / cover no-repeat url(${JSON.stringify(src)})`,
    onLoad,
    onError,
  }
}

/** FlutedProof on `root`: the shader, plus drag-to-tilt while `onAngleChange` is given. */
export function createFlutedProof(root: HTMLElement, initial: FlutedProofOptions) {
  let options = initial
  const shader = createShader(root, flutedProofShader(options))
  let dragging = -1

  const tilt = (event: PointerEvent) => {
    const rect = root.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)))
    options.onAngleChange?.(Math.round(x * 100) - 50)
  }
  const down = (event: PointerEvent) => {
    if (!options.onAngleChange) return
    dragging = event.pointerId
    root.setPointerCapture(event.pointerId)
    tilt(event)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerId === dragging) tilt(event)
  }
  const up = (event: PointerEvent) => {
    if (event.pointerId === dragging) dragging = -1
  }
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerup', up)
  root.addEventListener('pointercancel', up)

  const sync = () => {
    root.style.touchAction = options.onAngleChange ? 'pan-y' : ''
    root.style.cursor = options.onAngleChange ? 'ew-resize' : ''
  }
  sync()

  return {
    update(next: FlutedProofOptions) {
      options = next
      sync()
      shader.update(flutedProofShader(next))
    },
    destroy() {
      root.removeEventListener('pointerdown', down)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerup', up)
      root.removeEventListener('pointercancel', up)
      root.style.touchAction = ''
      root.style.cursor = ''
      shader.destroy()
    },
  }
}
