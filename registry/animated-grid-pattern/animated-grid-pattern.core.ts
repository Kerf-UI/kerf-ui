// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type AnimatedGridOptions = {
  /** Cell width in pixels. */
  width: number
  /** Cell height in pixels. */
  height: number
  /** How many squares are lit at any time. */
  numSquares: number
  /** Highest opacity a square reaches, from 0 to 1. */
  maxOpacity: number
  /** Seconds a square takes to fade in, and again to fade out. */
  duration: number
  /** Seconds a square stays lit between the two fades. */
  repeatDelay: number
}

const SVG_NS = 'http://www.w3.org/2000/svg'

/**
 * Owns the squares inside `group`, an SVG group already offset to the grid's
 * origin. Each square fades in, holds, fades out, then jumps to another random
 * cell. The fades are Web Animations on opacity, which the browser runs off the
 * main thread. They pause while the grid is off screen or the tab is hidden; under reduced motion the
 * squares sit still at full strength.
 */
export function createAnimatedGrid(group: SVGGElement, initial: AnimatedGridOptions) {
  let options = initial
  const svg = group.ownerSVGElement!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let areaWidth = 0
  let areaHeight = 0
  let visible = false
  let rects: SVGRectElement[] = []
  let animations: (Animation | undefined)[] = []
  // One keyframe list and one timing length serve every square: built per options, not per fade.
  let keyframes: Keyframe[] = []
  let total = 0

  const place = (rect: SVGRectElement) => {
    const col = Math.floor((Math.random() * areaWidth) / options.width)
    const row = Math.floor((Math.random() * areaHeight) / options.height)
    rect.setAttribute('x', String(col * options.width + 1))
    rect.setAttribute('y', String(row * options.height + 1))
  }

  const run = (index: number, first: boolean) => {
    const rect = rects[index]!
    place(rect)
    if (reduced.matches) {
      rect.style.opacity = String(options.maxOpacity)
      return
    }
    rect.style.opacity = '0'
    // Only the first round is staggered: afterwards the squares drift apart on their own.
    const animation = rect.animate(keyframes, {
      duration: total,
      delay: first ? index * 100 : 0,
      fill: 'backwards',
    })
    animation.onfinish = () => run(index, false)
    if (!running()) animation.pause()
    animations[index] = animation
  }

  const clear = () => {
    for (const animation of animations) {
      if (!animation) continue
      animation.onfinish = null
      animation.cancel()
    }
    animations = []
    for (const rect of rects) rect.remove()
    rects = []
  }

  const bake = () => {
    const { duration, repeatDelay, maxOpacity } = options
    const length = Math.max(2 * duration + repeatDelay, 0.001)
    total = length * 1000
    keyframes = [
      { opacity: 0, offset: 0, easing: 'ease-out' },
      { opacity: maxOpacity, offset: duration / length, easing: 'linear' },
      { opacity: maxOpacity, offset: (duration + repeatDelay) / length, easing: 'ease-in' },
      { opacity: 0, offset: 1 },
    ]
  }

  const build = () => {
    clear()
    if (!areaWidth || !areaHeight) return
    bake()
    const w = String(options.width - 1)
    const h = String(options.height - 1)
    const fragment = document.createDocumentFragment()
    for (let i = 0; i < options.numSquares; i += 1) {
      const rect = document.createElementNS(SVG_NS, 'rect')
      rect.setAttribute('width', w)
      rect.setAttribute('height', h)
      rect.setAttribute('stroke-width', '0')
      // The squares take the text colour, as the grid's lines take the stroke colour.
      // Kerf's touch: the first square is the one lit in the theme's red.
      rect.setAttribute('fill', i === 0 ? 'var(--primary)' : 'currentColor')
      fragment.append(rect)
      rects.push(rect)
    }
    group.append(fragment)
    for (let i = 0; i < rects.length; i += 1) run(i, true)
  }

  const running = () => visible && !document.hidden

  const sync = () => {
    const go = running()
    for (const animation of animations) {
      if (go) animation?.play()
      else animation?.pause()
    }
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect
    if (width === areaWidth && height === areaHeight) return
    areaWidth = width
    areaHeight = height
    build()
  })
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  resizeObserver.observe(svg)
  intersectionObserver.observe(svg)
  reduced.addEventListener('change', build)
  document.addEventListener('visibilitychange', sync)

  return {
    update(next: AnimatedGridOptions) {
      const previous = options
      options = next
      if (
        next.width !== previous.width ||
        next.height !== previous.height ||
        next.numSquares !== previous.numSquares ||
        next.maxOpacity !== previous.maxOpacity ||
        next.duration !== previous.duration ||
        next.repeatDelay !== previous.repeatDelay
      ) {
        build()
      }
    },
    destroy() {
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      reduced.removeEventListener('change', build)
      document.removeEventListener('visibilitychange', sync)
      clear()
    },
  }
}
