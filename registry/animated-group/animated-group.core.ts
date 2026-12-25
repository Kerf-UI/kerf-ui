// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// Numbers the children of a group and starts their CSS animation, on mount or when the group
// scrolls into view. The animation itself is CSS: see animated-group.styles.ts.

export type AnimatedGroupWhen = 'view' | 'mount'

export type AnimatedGroupOptions = {
  /** Start on mount, or when the group first scrolls into view. */
  when: AnimatedGroupWhen
}

// One observer serves every group on the page, instead of one per group. A group is dropped from
// it the moment it starts, so nothing keeps watching a group that has already played.
const waiting = new Map<Element, () => void>()
let shared: IntersectionObserver | undefined

function watch(root: Element, start: () => void) {
  // why: a small inset so a group peeking in at the very edge waits until it is really seen.
  shared ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) waiting.get(entry.target)?.()
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  waiting.set(root, start)
  shared.observe(root)
}

function unwatch(root: Element) {
  if (!waiting.delete(root)) return
  shared?.unobserve(root)
  if (!waiting.size) {
    shared?.disconnect()
    shared = undefined
  }
}

export function createAnimatedGroup(root: HTMLElement, initial: AnimatedGroupOptions) {
  let options = initial

  const number = () => {
    for (let i = 0; i < root.children.length; i++)
      (root.children[i] as HTMLElement).style.setProperty('--kerf-i', String(i))
  }

  const play = () => {
    root.dataset.play = ''
    unwatch(root)
  }

  // A child that has finished is marked, so the stylesheet lets go of its compositor layer.
  const settled = (e: AnimationEvent) => {
    if (e.target instanceof HTMLElement && e.target.parentElement === root)
      e.target.dataset.done = ''
  }

  function arm() {
    if (root.dataset.play !== undefined) return
    if (options.when === 'mount' || typeof IntersectionObserver === 'undefined') return play()
    unwatch(root)
    watch(root, play)
  }

  // Children added later are numbered too, so they join the stagger in order.
  const mutations = new MutationObserver(number)
  mutations.observe(root, { childList: true })
  root.addEventListener('animationend', settled)
  number()
  arm()

  return {
    update(next: AnimatedGroupOptions) {
      const changed = next.when !== options.when
      options = next
      if (changed) arm()
    },
    destroy() {
      unwatch(root)
      mutations.disconnect()
      root.removeEventListener('animationend', settled)
    },
  }
}
