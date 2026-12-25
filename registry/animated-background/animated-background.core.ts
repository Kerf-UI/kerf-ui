// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// One highlight that slides between the items of a root. Items are the elements with a
// `data-id`. No framework code: both wrappers only render the root, the items and the highlight.

export type AnimatedBackgroundTrigger = 'click' | 'hover'

export type AnimatedBackgroundOptions = {
  /** What moves the highlight: a click on an item, or the pointer or focus being on one. */
  trigger: AnimatedBackgroundTrigger
  /** The selected id. Leave undefined to let the core keep it (click trigger only). */
  value?: string | null
  /** The id selected at the start, when `value` is not given. */
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  /** Duration of the slide, in milliseconds. */
  duration?: number
}

const ITEM = '[data-id]'

export function createAnimatedBackground(root: HTMLElement, initial: AnimatedBackgroundOptions) {
  let options = initial
  let items: HTMLElement[] = []
  let selected: string | null = initial.value ?? initial.defaultValue ?? null
  let hovered: string | null = null
  let pointerIn = false
  let settle = 0
  const highlight = root.querySelector<HTMLElement>(':scope > .kerf-abg-highlight')!

  const isDisabled = (el: HTMLElement) =>
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    el.dataset.disabled === 'true'

  const active = () =>
    options.trigger === 'hover' ? hovered : options.value !== undefined ? options.value : selected

  function itemOf(target: EventTarget | null) {
    const el = target instanceof Element ? target.closest<HTMLElement>(ITEM) : null
    return el && root.contains(el) && !isDisabled(el) ? el : null
  }

  /** Item box in the root's own pixels: screen rects divided by the zoom the root sits in. */
  function measure(el: HTMLElement) {
    const rect = root.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    const scale = root.offsetWidth ? rect.width / root.offsetWidth : 1
    return {
      x: (box.left - rect.left) / scale - root.clientLeft + root.scrollLeft,
      y: (box.top - rect.top) / scale - root.clientTop + root.scrollTop,
      w: box.width / scale,
      h: box.height / scale,
    }
  }

  /** Puts the highlight on the active item. `animate` false jumps there (first paint, resize). */
  function render(animate: boolean) {
    const id = active()
    const el = id === null ? undefined : items.find((i) => i.dataset.id === id)
    for (const item of items) {
      const on = item === el
      item.dataset.active = String(on)
      const role = item.getAttribute('role')
      if (role === 'tab') item.setAttribute('aria-selected', String(on))
      else if (role === 'radio') item.setAttribute('aria-checked', String(on))
      else if (!role && options.trigger === 'click' && item.localName === 'button')
        item.setAttribute('aria-pressed', String(on))
    }
    if (!el) {
      root.dataset.visible = 'false'
      return
    }
    const box = measure(el)
    // why: coming back from hidden, or resizing, must not slide across the root.
    const jump = !animate || root.dataset.visible !== 'true'
    if (jump) highlight.dataset.instant = ''
    highlight.style.setProperty('--ab-x', box.x + 'px')
    highlight.style.setProperty('--ab-y', box.y + 'px')
    highlight.style.setProperty('--ab-w', box.w + 'px')
    highlight.style.setProperty('--ab-h', box.h + 'px')
    root.dataset.visible = 'true'
    if (jump) {
      void highlight.offsetWidth // commit the jump before transitions come back
      cancelAnimationFrame(settle)
      settle = requestAnimationFrame(() => delete highlight.dataset.instant)
    }
  }

  function setSelected(id: string | null) {
    if (id === active()) return
    if (options.trigger === 'click') {
      if (options.value === undefined) selected = id
      options.onValueChange?.(id)
    } else {
      hovered = id
      options.onValueChange?.(id)
    }
    render(true)
  }

  const onClick = (e: MouseEvent) => {
    const el = itemOf(e.target)
    if (el && options.trigger === 'click') setSelected(el.dataset.id ?? null)
  }
  const onOver = (e: PointerEvent) => {
    pointerIn = true
    const el = itemOf(e.target)
    if (el && options.trigger === 'hover') setSelected(el.dataset.id ?? null)
  }
  const onLeave = () => {
    pointerIn = false
    if (options.trigger === 'hover') setSelected(null)
  }
  const onFocusIn = (e: FocusEvent) => {
    const el = itemOf(e.target)
    if (el && options.trigger === 'hover') setSelected(el.dataset.id ?? null)
  }
  const onFocusOut = (e: FocusEvent) => {
    if (options.trigger === 'hover' && !pointerIn && !root.contains(e.relatedTarget as Node | null))
      setSelected(null)
  }

  function collect() {
    items = [...root.querySelectorAll<HTMLElement>(ITEM)]
    for (const item of items) resize.observe(item) // observing twice is a no-op
  }

  // Items change size when text wraps, fonts load or the window moves: re-measure without sliding.
  // why: observing N items fires N entries at once, and a burst of mutations is common; one frame, one measure.
  let remeasure = 0
  const schedule = (recollect: boolean) => {
    if (gone) return
    if (recollect) stale = true
    if (remeasure) return
    remeasure = requestAnimationFrame(() => {
      remeasure = 0
      if (stale) collect()
      stale = false
      render(false)
    })
  }
  let stale = false
  let gone = false
  const resize = new ResizeObserver(() => schedule(false))
  const mutations = new MutationObserver(() => schedule(true))

  root.addEventListener('click', onClick)
  root.addEventListener('pointerover', onOver)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('focusout', onFocusOut)
  resize.observe(root)
  mutations.observe(root, { childList: true, subtree: true })
  void document.fonts?.ready.then(() => schedule(false))
  root.style.setProperty('--ab-duration', (options.duration ?? 480) + 'ms')
  collect()
  render(false)

  return {
    update(next: AnimatedBackgroundOptions) {
      const changed = next.value !== options.value || next.trigger !== options.trigger
      if (next.trigger !== options.trigger) hovered = null
      options = next
      root.style.setProperty('--ab-duration', (options.duration ?? 480) + 'ms')
      if (changed) render(true)
    },
    destroy() {
      gone = true
      cancelAnimationFrame(settle)
      cancelAnimationFrame(remeasure)
      resize.disconnect()
      mutations.disconnect()
      root.removeEventListener('click', onClick)
      root.removeEventListener('pointerover', onOver)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
    },
  }
}
