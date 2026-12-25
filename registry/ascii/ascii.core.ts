import { createShader, type ShaderFrame, type ShaderOptions } from '../shader/shader.core'

export type AsciiOptions = {
  /** An image to print in characters (same origin, or served with CORS). Leave it out for drifting noise. */
  src?: string
  /** Height of one character cell in CSS pixels; the width is 0.6 of it. */
  cell?: number
  /** Characters from empty to dense. */
  ramp?: string
  /** Drift speed of the noise. 1 is the intended pace. */
  speed?: number
  /** From -1 to 1: darker or lighter. */
  exposure?: number
  /** Colour of the characters, any CSS colour. */
  ink?: string
  /** Colour of the paper, any CSS colour. */
  paper?: string
}

const FRAGMENT = `
uniform ivec2 uCellPx;
uniform int uGlyphs;
uniform float uExposure;
uniform vec3 uInk, uPaper;
uniform sampler2D uAtlas, uPicture;
uniform vec2 uPictureSize;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
  return v;
}
void main(){
  ivec2 px = ivec2(gl_FragCoord.xy);
  ivec2 id = px / uCellPx;
  ivec2 local = px - id * uCellPx;
  // one brightness value per character cell, read at its centre
  vec2 c = (vec2(id) + 0.5) * vec2(uCellPx);
  float v;
  if (uPictureSize.x > 0.0) {
    float s = max(uResolution.x / uPictureSize.x, uResolution.y / uPictureSize.y);
    vec3 col = texture(uPicture, (c - 0.5 * uResolution) / (uPictureSize * s) + 0.5).rgb;
    v = dot(col, vec3(0.2126, 0.7152, 0.0722));
  } else {
    vec2 uv = c / uResolution.y * 3.0;
    vec2 q = vec2(fbm(uv + vec2(0.0, uTime * 0.05)), fbm(uv + vec2(5.2, 1.3) - uTime * 0.04));
    v = clamp((fbm(uv + q * 1.6 + vec2(uTime * 0.03, 0.0)) - 0.25) * 2.0, 0.0, 1.0);
  }
  v = clamp(v + uExposure * 0.5, 0.0, 0.999);
  int g = int(v * float(uGlyphs));
  // look the glyph up in the runtime atlas, texel for texel
  float m = texelFetch(uAtlas, ivec2(g * uCellPx.x + local.x, local.y), 0).r;
  fragColor = vec4(mix(uPaper, uInk, m), 1.0);
}`

const font = (px: number) => `${px}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

/**
 * Prints noise or an image as ASCII inside a fragment shader. The glyphs come
 * from an atlas drawn on a 2D canvas, rebuilt whenever the cell size in device
 * pixels or the ramp changes.
 */
export function createAscii(root: HTMLElement, initial: AsciiOptions) {
  let options = initial
  const atlas = document.createElement('canvas')
  const context = atlas.getContext('2d')!
  let key = ''
  let chars: string[] = []
  let cw = 7
  let ch = 12

  /** One row of glyphs, each exactly one cell in device pixels, white on black. Returns true when it redrew. */
  const sync = (ratio: number) => {
    const ramp = options.ramp?.length ? options.ramp : ' .:-=+*#%@'
    const nextChars = Array.from(ramp || ' #')
    const nch = Math.max(4, Math.round((options.cell ?? 12) * ratio))
    const ncw = Math.max(3, Math.round(nch * 0.6))
    const next = `${ncw}x${nch}:${nextChars.join('')}`
    if (next === key) return false
    key = next
    chars = nextChars
    cw = ncw
    ch = nch
    atlas.width = cw * chars.length
    atlas.height = ch
    context.fillStyle = '#000'
    context.fillRect(0, 0, atlas.width, ch)
    context.fillStyle = '#fff'
    context.font = font(Math.round(ch * 0.82))
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    chars.forEach((glyph, i) => context.fillText(glyph, i * cw + cw / 2, ch / 2 + 1))
    return true
  }
  sync(Math.min(2, window.devicePixelRatio || 1))

  const frame = (f: ShaderFrame) => {
    if (sync(f.pixelRatio)) f.texture('uAtlas', atlas)
    f.set('uCellPx', [cw, ch])
    f.set('uGlyphs', chars.length)
  }

  const toShader = (): ShaderOptions => {
    const paper = options.paper ?? 'var(--background)'
    return {
      fragment: FRAGMENT,
      colors: { uInk: options.ink ?? 'var(--foreground)', uPaper: paper },
      uniforms: { uExposure: options.exposure ?? 0 },
      textures: { uAtlas: atlas, uPicture: options.src },
      animate: !options.src,
      speed: options.speed ?? 1,
      still: 6,
      fallback: options.src ? `${paper} url("${options.src}") center / cover no-repeat` : paper,
      frame,
    }
  }

  const shader = createShader(root, toShader())
  return {
    update(next: AsciiOptions) {
      options = next
      shader.update(toShader())
    },
    destroy: () => shader.destroy(),
  }
}
