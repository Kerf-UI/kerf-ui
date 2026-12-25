// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Builds the pieces and plays the reveal. No framework code.
import { parseGrid, pixelImageStyles } from './pixel-image.styles'

export type PixelImageOptions = {
  src: string
  /** Accessible description of the picture. */
  alt: string
  /** The grid, written `<columns>x<rows>`, each between 1 and 16. */
  grid: string
  /** Start in grey and fade to colour once the pieces are in. */
  grayscaleAnimation: boolean
  /** How long each piece takes to fade in, in ms. */
  pixelFadeInDuration: number
  /** The latest a piece may start fading in, in ms. */
  maxAnimationDelay: number
  /** When the colour starts to come back, in ms after the reveal starts. */
  colorRevealDelay: number
}

// why: decoding is shared, so two instances of one picture (or a rebuild) decode it once.
const decoded = new Map<string, Promise<void>>()
function decode(src: string) {
  let pending = decoded.get(src)
  if (!pending) {
    const image = new Image()
    image.src = src
    pending = image.decode().catch(() => undefined)
    decoded.set(src, pending)
  }
  return pending
}

/** Reveals the picture piece by piece the first time it scrolls into view. */
export function createPixelImage(root: HTMLElement, initial: PixelImageOptions) {
  let options = initial
  let observer: IntersectionObserver | undefined
  let timer = 0
  let doneTimer = 0
  let token = 0 // bumps whenever the pieces are rebuilt, to drop a late image load
  const piece = pixelImageStyles().piece()
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')

  function build() {
    clearTimeout(timer)
    clearTimeout(doneTimer)
    observer?.disconnect()
    root.replaceChildren()
    root.removeAttribute('data-revealed')
    root.removeAttribute('data-done')
    const mine = ++token
    const { cols, rows } = parseGrid(options.grid)
    const fade = reduceMotion.matches ? 0 : options.pixelFadeInDuration

    root.role = 'img'
    root.ariaLabel = options.alt
    root.style.setProperty('--pixel-fade', fade + 'ms')
    root.style.setProperty(
      '--pixel-gray',
      options.grayscaleAnimation && !reduceMotion.matches ? '1' : '0',
    )

    for (let i = 0; i < cols * rows; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      const el = document.createElement('div')
      el.className = piece
      el.setAttribute('aria-hidden', 'true')
      // why: a half-pixel of overlap hides the hairline seams between neighbouring pieces.
      el.style.cssText = [
        `left:calc(${(col * 100) / cols}% - 0.5px)`,
        `top:calc(${(row * 100) / rows}% - 0.5px)`,
        `width:calc(${100 / cols}% + 1px)`,
        `height:calc(${100 / rows}% + 1px)`,
        `background-image:url("${options.src.replace(/"/g, '%22')}")`,
        `background-size:${cols * 100}% ${rows * 100}%`,
        `background-position:${cols > 1 ? (col / (cols - 1)) * 100 : 0}% ${rows > 1 ? (row / (rows - 1)) * 100 : 0}%`,
        `transition-duration:var(--pixel-fade)`,
        `transition-delay:${reduceMotion.matches ? 0 : Math.round(Math.random() * options.maxAnimationDelay)}ms`,
      ].join(';')
      root.append(el)
    }

    // The pieces only fade (opacity + transform); the grey is ONE filter on the box, not one per piece.
    function reveal() {
      if (mine !== token) return
      root.dataset.revealed = ''
      if (options.grayscaleAnimation && !reduceMotion.matches) {
        timer = window.setTimeout(
          () => root.style.setProperty('--pixel-gray', '0'),
          options.colorRevealDelay,
        )
      }
      // once the last piece has landed, release the compositor layers
      doneTimer = window.setTimeout(
        () => (root.dataset.done = ''),
        reduceMotion.matches ? 0 : options.maxAnimationDelay + fade + 50,
      )
    }

    // Wait for the picture so the pieces never fade in empty, then wait for the viewport.
    void decode(options.src).then(() => {
      if (mine !== token) return
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        observer?.disconnect()
        reveal()
      })
      observer.observe(root)
    })
  }

  build()

  return {
    update(next: PixelImageOptions) {
      const changed = (Object.keys(next) as (keyof PixelImageOptions)[]).some(
        (key) => next[key] !== options[key],
      )
      options = next
      if (changed) build()
    },
    destroy() {
      token++
      clearTimeout(timer)
      clearTimeout(doneTimer)
      observer?.disconnect()
    },
  }
}
