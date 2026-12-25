// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// Grows the toolbar into its panel and back. No framework code: it reads the markup the wrappers
// render (data-toolbar-surface, -idle, -panel, -open, -close) and owns the open state from then on.

export type ToolbarDynamicOptions = {
  /** Width of the toolbar when it is open, in pixels. */
  width: number
  /** Called when the user opens or closes it (a click, Escape, a click outside). */
  onOpenChange?: (open: boolean) => void
}

// Kerf's ease-out: fast start, long settle. The surface clips its content, so the width never overshoots.
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'
const DURATION = 380
const FOCUSABLE = '[data-autofocus], input, textarea, select'

export function createToolbarDynamic(
  root: HTMLElement,
  initial: ToolbarDynamicOptions & { open: boolean },
) {
  let options: ToolbarDynamicOptions = initial
  let open = initial.open
  let animations: Animation[] = []
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const surface = root.querySelector<HTMLElement>('[data-toolbar-surface]')!
  const idle = root.querySelector<HTMLElement>('[data-toolbar-idle]')!
  const panel = root.querySelector<HTMLElement>('[data-toolbar-panel]')!

  function mark() {
    root.dataset.state = open ? 'open' : 'closed'
    for (const opener of root.querySelectorAll('[data-toolbar-open]')) {
      opener.setAttribute('aria-expanded', String(open))
      if (panel.id) opener.setAttribute('aria-controls', panel.id)
    }
  }

  /** Shows the state, with or without the morph. */
  function show(animate: boolean) {
    // why: offsetWidth is in the toolbar's own pixels, also inside a zoomed or scaled container,
    // and it follows a width animation that is still running.
    const from = surface.offsetWidth
    animations.forEach((animation) => animation.cancel())
    animations = []

    const incoming = open ? panel : idle
    const outgoing = open ? idle : panel
    incoming.hidden = false
    outgoing.hidden = true
    surface.style.width = open ? `${options.width}px` : ''
    mark()
    listen(open)
    const to = surface.offsetWidth

    if (animate && !reduceMotion.matches && from !== to) {
      outgoing.hidden = false
      animations.push(
        surface.animate({ width: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASE }),
        outgoing.animate(
          { opacity: [1, 0] },
          { duration: DURATION * 0.3, easing: 'ease-in', fill: 'forwards' },
        ),
        incoming.animate(
          { opacity: [0, 1] },
          {
            duration: DURATION * 0.55,
            delay: DURATION * 0.25,
            easing: 'ease-out',
            fill: 'backwards',
          },
        ),
      )
      // why: the outgoing row only has to stay while it fades; after that it must not hold the width.
      // A new show() cancels these animations, so this never fires on a stale state.
      animations[1]!.onfinish = () => {
        outgoing.hidden = true
      }
    }
  }

  function request(next: boolean, refocus: boolean) {
    if (next === open) return
    const hadFocus = panel.contains(document.activeElement)
    open = next
    show(true)
    options.onOpenChange?.(open)
    if (open) {
      const field = panel.querySelector<HTMLElement>(FOCUSABLE)
      field?.focus({ preventScroll: true })
    } else if (refocus || hadFocus) {
      root.querySelector<HTMLElement>('[data-toolbar-open]')?.focus({ preventScroll: true })
    }
  }

  const onClick = (event: Event) => {
    const target = event.target as Element
    if (target.closest('[data-toolbar-open]')) request(true, false)
    else if (target.closest('[data-toolbar-close]')) request(false, true)
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) request(false, true)
  }
  const onPointerDown = (event: PointerEvent) => {
    if (open && !root.contains(event.target as Node)) request(false, false)
  }

  // why: the document-level listeners exist only while the panel is open, so a closed toolbar costs nothing.
  let listening = false
  function listen(on: boolean) {
    if (on === listening) return
    listening = on
    if (on) {
      document.addEventListener('keydown', onKey)
      document.addEventListener('pointerdown', onPointerDown)
    } else {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }

  root.addEventListener('click', onClick)
  show(false)

  return {
    update(next: ToolbarDynamicOptions & { open?: boolean }) {
      const widthChanged = next.width !== options.width
      options = next
      if (next.open !== undefined && next.open !== open) {
        open = next.open
        show(true)
      } else if (widthChanged && open) {
        surface.style.width = `${next.width}px`
      }
    },
    destroy() {
      root.removeEventListener('click', onClick)
      listen(false)
      animations.forEach((animation) => animation.cancel())
    },
  }
}
