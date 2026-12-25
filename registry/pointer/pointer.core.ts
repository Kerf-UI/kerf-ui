// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

const HOST = 'data-kerf-pointer'
const STYLE_ID = 'kerf-pointer'

/** Hides the native cursor on the host and everything inside it, links and buttons included. */
function injectStyle() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `[${HOST}], [${HOST}] * { cursor: none !important; }`
  document.head.append(style)
}

/**
 * Puts the cursor in the top layer, where no parent can move or clip it: a fixed element inside a
 * transformed or contained box is placed against that box, not against the screen. Called on every
 * entry, so it also comes above a dialog opened since the last one.
 */
function raise(el: HTMLElement) {
  if (!el.showPopover) return
  el.popover = 'manual'
  if (el.matches(':popover-open')) el.hidePopover()
  el.showPopover()
  void el.offsetWidth // laid out at rest first, so that its entrance plays
}

/**
 * Moves the cursor element `el` with the pointer while it is over the parent
 * element, and shows or hides it with a `data-active` attribute that the
 * component styles animate. The native cursor is hidden only while this is
 * attached, which needs a fine pointer: touch screens keep theirs.
 */
// Under CSS zoom a fixed element's offsets are zoomed too: undo it so it sits on the pointer.
const zoomOf = (node: Element) =>
  (node as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1

// One scheduler for every Pointer: pointer events only record the position, and a
// single rAF writes each moved cursor once per frame (a 1000 Hz mouse costs 60 writes a second).
type Slot = { el: HTMLElement; x: number; y: number; dirty: boolean }
const slots = new Set<Slot>()
let raf = 0

function flush() {
  raf = 0
  for (const slot of slots) {
    if (!slot.dirty) continue
    slot.dirty = false
    slot.el.style.transform = `translate3d(${slot.x}px, ${slot.y}px, 0) translate(-50%, -50%)`
  }
}

export function createPointer(el: HTMLElement) {
  injectStyle()
  const host = el.parentElement
  const fine = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')

  const slot: Slot = { el, x: 0, y: 0, dirty: false }
  let zoom = 1

  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') raise(el)
    zoom = zoomOf(el) // read once per entry, not on every move
    move(event)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    slot.x = event.clientX / zoom
    slot.y = event.clientY / zoom
    slot.dirty = true
    if (!raf) raf = requestAnimationFrame(flush)
    if (!el.hasAttribute('data-active')) el.setAttribute('data-active', '')
  }
  const leave = () => {
    el.removeAttribute('data-active')
    el.removeAttribute('data-pressed')
  }
  const down = () => el.setAttribute('data-pressed', '')
  const up = () => el.removeAttribute('data-pressed')

  const detach = () => {
    host?.removeEventListener('pointerenter', enter)
    host?.removeEventListener('pointermove', move)
    host?.removeEventListener('pointerdown', down)
    host?.removeEventListener('pointerup', up)
    slots.delete(slot)
    host?.removeEventListener('pointerleave', leave)
    host?.removeAttribute(HOST)
    leave()
  }

  const sync = () => {
    if (!host) return
    detach()
    if (!fine.matches) return
    host.setAttribute(HOST, '')
    slots.add(slot)
    host.addEventListener('pointerenter', enter)
    host.addEventListener('pointermove', move, { passive: true })
    host.addEventListener('pointerdown', down, { passive: true })
    host.addEventListener('pointerup', up, { passive: true })
    host.addEventListener('pointerleave', leave)
  }

  fine.addEventListener('change', sync)
  sync()

  return {
    destroy() {
      fine.removeEventListener('change', sync)
      detach()
      el.popover = null
      el.style.transform = ''
    },
  }
}
