// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

type Job = { flush: () => void }

// One loop for every card: it wakes on a pointer move, writes each pending card once, then sleeps.
const pending: Job[] = []
let loopId = 0
// Bumped by any scroll or resize; a card re-measures only when its cached box is older than this.
let epoch = 0
let watching = 0

function loop() {
  loopId = 0
  // Writes only: no layout is read here, so a page of cards costs one style pass per frame.
  for (let i = 0; i < pending.length; i += 1) pending[i]!.flush()
  pending.length = 0
}

const bump = () => {
  epoch += 1
}

function watch(on: boolean) {
  watching += on ? 1 : -1
  if (on && watching === 1) {
    window.addEventListener('scroll', bump, { capture: true, passive: true })
    window.addEventListener('resize', bump, { passive: true })
  } else if (!on && watching === 0) {
    window.removeEventListener('scroll', bump, { capture: true })
    window.removeEventListener('resize', bump)
  }
}

/**
 * Follows the pointer over `root` and writes its position into two pairs of
 * custom properties, which the stylesheet turns into the border light, the
 * spotlight and the orb:
 * - `--kerf-magic-x` / `--kerf-magic-y`: removed when the pointer leaves, so
 *   the border light and the spotlight fall back to their off-screen start.
 * - `--kerf-magic-ox` / `--kerf-magic-oy`: written only in `orb` mode, and kept,
 *   so the orb fades out where it was.
 */
export function createMagicCard(root: HTMLElement) {
  let queued = false
  let px = 0
  let py = 0
  // The card's box, measured on entry and again only after a scroll or resize.
  let left = 0
  let top = 0
  let scale = 1
  let seen = -1

  const measure = () => {
    const rect = root.getBoundingClientRect()
    left = rect.left
    top = rect.top
    // The box may sit in a zoomed or scaled container: the pointer and the box are measured on
    // screen, the result is written in the element's own pixels.
    scale = rect.width / root.offsetWidth || 1
    seen = epoch
  }

  const job: Job = {
    flush() {
      queued = false
      const x = `${(px - left) / scale}px`
      const y = `${(py - top) / scale}px`
      root.style.setProperty('--kerf-magic-x', x)
      root.style.setProperty('--kerf-magic-y', y)
      if (root.firstElementChild?.classList.contains('kerf-magic-orb')) {
        root.style.setProperty('--kerf-magic-ox', x)
        root.style.setProperty('--kerf-magic-oy', y)
      }
    },
  }

  const queue = () => {
    if (queued) return
    queued = true
    pending.push(job)
    if (!loopId) loopId = requestAnimationFrame(loop)
  }

  const move = (event: PointerEvent) => {
    px = event.clientX
    py = event.clientY
    // The only layout read, and only when something scrolled or resized since the last one.
    if (seen !== epoch) measure()
    queue()
  }

  // The orb jumps to the pointer on entry, then follows it with a short glide.
  const enter = (event: PointerEvent) => {
    root.dataset.snap = ''
    measure()
    move(event)
    job.flush()
    requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.snap))
  }

  const reset = () => {
    queued = false
    const i = pending.indexOf(job)
    if (i >= 0) pending.splice(i, 1)
    root.style.removeProperty('--kerf-magic-x')
    root.style.removeProperty('--kerf-magic-y')
  }

  const hidden = () => {
    if (document.visibilityState !== 'visible') reset()
  }

  watch(true)
  root.addEventListener('pointerenter', enter)
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerleave', reset)
  root.addEventListener('pointercancel', reset)
  window.addEventListener('blur', reset)
  document.addEventListener('visibilitychange', hidden)

  return {
    destroy() {
      reset()
      watch(false)
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', reset)
      root.removeEventListener('pointercancel', reset)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', hidden)
    },
  }
}
