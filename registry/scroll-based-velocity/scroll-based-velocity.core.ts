// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type ScrollVelocityOptions = {
  /** Resting speed, in pixels per second. */
  baseVelocity: number
  /** 1 moves the row to the left, -1 to the right. */
  direction: 1 | -1
  /** Whether scrolling speeds the row up, and reverses it when scrolling up. */
  scrollReactivity: boolean
}

type Row = { tick: (dt: number, factor: number) => void }

// One loop and one scroll reading for every row on the page, running only while a row is on screen.
const active = new Set<Row>()
let frame = 0
let last = 0
let lastY = 0
let smooth = 0

const loop = (now: number) => {
  const dt = Math.min((now - last) / 1000, 0.1)
  last = now
  const y = window.scrollY
  if (dt > 0) {
    // Smoothing the raw speed keeps a wheel notch from jerking the rows.
    smooth += ((y - lastY) / dt - smooth) * (1 - Math.exp(-dt * 12))
  }
  lastY = y
  const factor = Math.sign(smooth) * Math.min(5, (Math.abs(smooth) / 1000) * 5)
  for (const row of active) row.tick(dt, factor)
  frame = requestAnimationFrame(loop)
}

// A hidden tab stops rAF; on return the first frame must not read the pause as a huge scroll jump.
const resume = () => {
  if (document.hidden || !frame) return
  last = performance.now()
  lastY = window.scrollY
  smooth = 0
}

const start = (row: Row) => {
  active.add(row)
  if (frame) return
  last = performance.now()
  lastY = window.scrollY
  smooth = 0
  document.addEventListener('visibilitychange', resume)
  frame = requestAnimationFrame(loop)
}

const stop = (row: Row) => {
  active.delete(row)
  if (active.size) return
  cancelAnimationFrame(frame)
  frame = 0
  document.removeEventListener('visibilitychange', resume)
}

/**
 * Scrolls the block inside `root` ([data-scroll-velocity-track] > [data-scroll-velocity-block])
 * endlessly, repeating it to fill the row. Scrolling the page speeds it up, and
 * scrolling up reverses it. Stands still for visitors who ask for reduced motion.
 */
export function createScrollVelocityRow(root: HTMLElement, initial: ScrollVelocityOptions) {
  let options = initial
  const track = root.querySelector<HTMLElement>('[data-scroll-velocity-track]')!
  const block = track.querySelector<HTMLElement>('[data-scroll-velocity-block]')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let heading: 1 | -1 = options.direction
  let offset = 0
  let width = 0
  let visible = false

  const paint = () => {
    track.style.transform = `translate3d(${-offset}px,0,0)`
  }

  const row: Row = {
    tick(dt, factor) {
      if (width <= 0) return
      const boost = Math.min(5, Math.abs(factor))
      if (options.scrollReactivity && boost > 0.1) {
        heading = (options.direction * (factor >= 0 ? 1 : -1)) as 1 | -1
      }
      const speed = options.baseVelocity * (options.scrollReactivity ? 1 + boost : 1)
      offset = (((offset + heading * speed * dt) % width) + width) % width
      paint()
    },
  }

  const sync = () => {
    if (visible && !reduced.matches) start(row)
    else stop(row)
  }

  // Repeats the block until the track is a full unit wider than the row, so the wrap never shows a gap.
  const fill = () => {
    for (const copy of track.querySelectorAll('[data-scroll-velocity-copy]')) copy.remove()
    width = block.getBoundingClientRect().width
    if (width <= 0) return
    const copies = Math.ceil(root.clientWidth / width) + 1
    for (let i = 0; i < copies; i++) {
      const copy = block.cloneNode(true) as HTMLElement
      copy.removeAttribute('data-scroll-velocity-block')
      copy.setAttribute('data-scroll-velocity-copy', '')
      copy.setAttribute('aria-hidden', 'true')
      track.append(copy)
    }
    offset %= width
    paint()
  }

  const resize = new ResizeObserver(fill)
  resize.observe(root)
  resize.observe(block)
  // Clones go stale when the content changes, so they are rebuilt.
  const content = new MutationObserver(fill)
  content.observe(block, { childList: true, characterData: true, subtree: true })
  const view = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    sync()
  })
  view.observe(root)
  reduced.addEventListener('change', sync)
  fill()

  return {
    update(next: ScrollVelocityOptions) {
      if (next.direction !== options.direction) heading = next.direction
      options = next
    },
    destroy() {
      stop(row)
      resize.disconnect()
      content.disconnect()
      view.disconnect()
      reduced.removeEventListener('change', sync)
    },
  }
}
