// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type SparklesTextOptions = {
  /** How many sparkles twinkle at once. */
  count: number
  /** Colours the sparkles are picked from, any CSS colour. */
  colors: string[]
}

const NS = 'http://www.w3.org/2000/svg'
const STAR =
  'M9.83 .84c.23-.63 1.12-.63 1.35 0l.69 1.88c.54 1.47.53 3.67 1.63 4.78 1.11 1.11 3.31 1.1 4.78 1.64l1.88.69c.63.23.63 1.12 0 1.35l-1.88.69c-1.47.54-3.67.53-4.78 1.64-1.11 1.11-1.1 3.31-1.64 4.78l-.69 1.88c-.23.63-1.12.63-1.35 0l-.69-1.88c-.54-1.47-.53-3.67-1.64-4.78-1.11-1.11-3.31-1.1-4.78-1.64L.84 11.17c-.63-.23-.63-1.12 0-1.35l1.88-.69c1.47-.54 3.67-.53 4.78-1.64 1.11-1.11 1.1-3.31 1.64-4.78z'

const random = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Scatters star shapes over `root` (an empty, absolutely positioned layer) that
 * twinkle one after another. Each star is a CSS animation; when it ends, the
 * star moves to a new spot with a new colour and size, and twinkles again. The
 * keyframes live in the component's stylesheet. Under reduced motion the stars
 * stay lit and still, and nothing moves them.
 */
export function createSparklesText(root: HTMLElement, initial: SparklesTextOptions) {
  let options = initial
  let stars: SVGSVGElement[] = []
  // The stars only run while the text is on screen.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry) root.toggleAttribute('data-paused', !entry.isIntersecting)
  })
  observer.observe(root)

  const place = (star: SVGSVGElement) => {
    const colors = options.colors
    star.style.left = `${random(0, 100)}%`
    star.style.top = `${random(0, 100)}%`
    star.style.setProperty('--kerf-sparkle-scale', String(random(0.6, 1.4)))
    const color = colors[Math.floor(Math.random() * colors.length)] ?? 'currentColor'
    ;(star.firstElementChild as SVGPathElement).style.fill = color
  }

  const build = () => {
    for (const star of stars) star.remove()
    stars = Array.from({ length: options.count }, () => {
      const star = document.createElementNS(NS, 'svg')
      star.setAttribute('viewBox', '0 0 21 21')
      star.setAttribute('class', 'kerf-sparkle')
      star.appendChild(document.createElementNS(NS, 'path')).setAttribute('d', STAR)
      // Each star keeps its own tempo for good, so they drift out of step.
      star.style.animationDuration = `${random(1.6, 3.2)}s`
      star.style.animationDelay = `${random(0, 2.4)}s`
      place(star)
      root.appendChild(star)
      return star
    })
  }

  const onIteration = (event: AnimationEvent) => {
    if (event.target instanceof SVGSVGElement) place(event.target)
  }

  root.addEventListener('animationiteration', onIteration)
  build()

  return {
    update(next: SparklesTextOptions) {
      const previous = options
      options = next
      if (
        next.count !== previous.count ||
        next.colors.length !== previous.colors.length ||
        next.colors.some((color, i) => color !== previous.colors[i])
      ) {
        build()
      }
    },
    destroy() {
      observer.disconnect()
      root.removeAttribute('data-paused')
      root.removeEventListener('animationiteration', onIteration)
      for (const star of stars) star.remove()
      stars = []
    },
  }
}
