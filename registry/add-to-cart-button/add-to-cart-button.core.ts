// The engine behind both the React and the Svelte component: no framework code.

export type AddToCartTarget = string | HTMLElement | null | (() => HTMLElement | null | undefined)

export type AddToCartOptions = {
  /** Controlled quantity. Leave it out to let the button keep its own count. */
  quantity?: number
  /** The starting quantity when uncontrolled. */
  defaultQuantity: number
  /** Stock: the + stops here. */
  max: number
  /** The idle label. */
  label: string
  /** Unit price, shown in the label and used for the subtotal line. */
  price?: number
  currency: string
  /** What is being bought, for screen readers. */
  itemName: string
  /** A picture for the flying thumbnail. Without it a dot flies. */
  image?: string
  /** Where the item flies to: an element, a selector or a getter. It gets a little bump. */
  target?: AddToCartTarget
  /** The line under the pill. */
  note: string
  onQuantityChange?: (quantity: number) => void
  /** The item has landed on `target` (or, without one, has flown off). */
  onLand?: (quantity: number) => void
}

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'
const clamp = (n: number, max: number) =>
  Math.min(Math.max(0, Math.floor(n) || 0), Math.max(0, max))

/** Drives the markup the wrappers render. Nothing re-renders in the framework. */
export function createAddToCartButton(root: HTMLElement, initial: AddToCartOptions) {
  let options = initial
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!
  const pill = q('.kerf-atc-pill')
  const add = q<HTMLButtonElement>('.kerf-atc-add')
  const addText = q('.kerf-atc-add-text')
  const step = q('.kerf-atc-step')
  const minus = q<HTMLButtonElement>('.kerf-atc-minus')
  const plus = q<HTMLButtonElement>('.kerf-atc-plus')
  const count = q('.kerf-atc-count')
  const srCount = q('.kerf-atc-sr-count')
  const status = q('.kerf-atc-sr')
  const hint = root.querySelector<HTMLElement>('.kerf-atc-hint')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const measureBox = document.createElement('span')
  measureBox.className = 'kerf-atc-measure'
  measureBox.setAttribute('aria-hidden', 'true')
  root.append(measureBox)

  let numEl = count.querySelector<HTMLElement>('.kerf-atc-num')!
  let own = clamp(options.defaultQuantity, options.max)
  let shown = -1
  let hintText: string | null = null
  let pendingFly = false
  let alive = true
  const timers: number[] = []
  let flights: Animation[] = []
  let idleW = 0

  const value = () => clamp(options.quantity ?? own, options.max)
  const money = (n: number) =>
    `${options.currency}${n.toLocaleString('en', { maximumFractionDigits: 2 })}`
  const labelText = () =>
    options.price != null ? `${options.label} · ${money(options.price)}` : options.label

  const numWidth = (text: string) => {
    const ghost = document.createElement('span')
    ghost.className = 'kerf-atc-num'
    ghost.textContent = text
    measureBox.replaceChildren(ghost)
    return Math.ceil(ghost.offsetWidth)
  }
  const measure = (qty: number) => {
    const clone = add.cloneNode(true) as HTMLElement
    clone.removeAttribute('inert')
    measureBox.replaceChildren(clone)
    idleW = Math.ceil(clone.offsetWidth)
    const stepperFor = (text: string) => 2 * plus.offsetWidth + Math.max(numWidth(text) + 10, 30)
    const stepper = stepperFor(String(Math.max(1, qty)))
    const widest = stepperFor(String(Math.min(Math.max(1, options.max), 999)))
    measureBox.replaceChildren()
    return { idle: idleW, stepper, widest }
  }
  const setWidth = (qty: number) => {
    const w = measure(qty)
    pill.style.width = `${qty > 0 ? w.stepper : w.idle}px`
    // The component keeps the room of its widest state, so the pill morphs in place and
    // whatever sits beside it (the cart it flies to) never slides.
    root.style.minWidth = `${Math.max(w.idle, w.widest)}px`
  }

  const announce = (text: string) => {
    status.textContent = ''
    // why: a fresh node each time makes a repeated message (same text twice) announce again.
    const el = document.createElement('span')
    el.textContent = text
    status.replaceChildren(el)
  }

  const setHint = (text: string) => {
    if (!hint || text === hintText) return
    hintText = text
    const span = document.createElement('span')
    span.textContent = text
    hint.replaceChildren(...(text ? [span] : []))
  }
  const hintFor = (qty: number) => {
    if (qty <= 0) return options.note
    const sum = options.price != null ? ` · ${money(options.price * qty)}` : ''
    return qty >= options.max && options.max > 1
      ? `That's all we have · ${qty} in your cart${sum}`
      : `${qty} in your cart${sum}`
  }

  const roll = (text: string, dir: number) => {
    const old = numEl
    const next = document.createElement('span')
    next.className = 'kerf-atc-num'
    next.setAttribute('aria-hidden', 'true')
    next.textContent = text
    count.append(next)
    numEl = next
    if (reduced.matches || !dir) {
      old.remove()
      return
    }
    const out = old.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${-dir * 70}%)`, opacity: 0 },
      ],
      { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
    )
    out.onfinish = () => old.remove()
    next.animate(
      [
        { transform: `translateY(${dir * 80}%)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 460, easing: SPRING },
    )
  }

  const rect = (el: Element) => el.getBoundingClientRect()
  const centre = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 })

  const resolveTarget = (): HTMLElement | null => {
    const t = options.target
    const el = typeof t === 'function' ? t() : typeof t === 'string' ? document.querySelector(t) : t
    return el instanceof HTMLElement && el.isConnected ? el : null
  }

  // The item leaves the button, arcs to the target and the target bumps. Without a target it
  // just lifts off and fades.
  const fly = (from: HTMLElement, qty: number) => {
    const target = resolveTarget()
    const done = () => {
      if (alive) options.onLand?.(qty)
    }
    if (reduced.matches) return done()
    const dot = document.createElement('span')
    dot.className = 'kerf-atc-fly'
    dot.setAttribute('aria-hidden', 'true')
    if (options.image) {
      dot.dataset.image = '1'
      dot.style.backgroundImage = `url("${options.image.replace(/"/g, '%22')}")`
    }
    root.append(dot)
    const o = centre(rect(dot))
    const a = centre(rect(from))
    const finish = (anim: Animation, then?: () => void) => {
      flights.push(anim)
      anim.onfinish = () => {
        dot.remove()
        flights = flights.filter((f) => f !== anim)
        then?.()
      }
      anim.oncancel = () => dot.remove()
    }
    if (!target) {
      finish(
        dot.animate(
          [
            { transform: `translate(${a.x - o.x}px, ${a.y - o.y}px) scale(.4)`, opacity: 0 },
            {
              transform: `translate(${a.x - o.x}px, ${a.y - o.y - 22}px) scale(1.2)`,
              opacity: 1,
              offset: 0.3,
            },
            { transform: `translate(${a.x - o.x}px, ${a.y - o.y - 70}px) scale(.3)`, opacity: 0 },
          ],
          { duration: 620, easing: 'cubic-bezier(.3,.6,.4,1)' },
        ),
        done,
      )
      return
    }
    const b = centre(rect(target))
    const cx = (a.x + b.x) / 2
    const cy = Math.min(a.y, b.y) - 90 - Math.abs(a.x - b.x) * 0.12
    const frames: Keyframe[] = []
    const N = 18
    for (let i = 0; i <= N; i++) {
      const t = i / N
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2 // ease in-out along the arc
      const x = (1 - e) ** 2 * a.x + 2 * (1 - e) * e * cx + e * e * b.x
      const y = (1 - e) ** 2 * a.y + 2 * (1 - e) * e * cy + e * e * b.y
      frames.push({
        transform: `translate(${(x - o.x).toFixed(1)}px, ${(y - o.y).toFixed(1)}px) scale(${(1 - 0.55 * e).toFixed(3)})`,
        opacity: t < 0.04 ? t / 0.04 : t > 0.92 ? (1 - t) / 0.08 : 1,
      })
    }
    finish(dot.animate(frames, { duration: 720, easing: 'linear' }), () => {
      if (!alive) return
      target.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.24)', offset: 0.35 },
          { transform: 'scale(.94)', offset: 0.65 },
          { transform: 'scale(1)' },
        ],
        { duration: 460, easing: 'ease-out' },
      )
      done()
    })
  }

  const render = (qty: number, withFly: boolean) => {
    const prev = shown
    shown = qty
    const on = qty > 0
    const hadFocusInside = root.contains(document.activeElement)
    root.dataset.state = on ? 'stepper' : 'idle'
    root.toggleAttribute('data-one', qty === 1)
    root.toggleAttribute('data-max', on && qty >= options.max)
    add.toggleAttribute('inert', on)
    step.toggleAttribute('inert', !on)
    addText.textContent = labelText()
    plus.setAttribute('aria-disabled', String(qty >= options.max))
    plus.setAttribute('aria-label', `Add one more ${options.itemName}`)
    minus.setAttribute(
      'aria-label',
      qty === 1 ? `Remove ${options.itemName} from cart` : `Remove one ${options.itemName}`,
    )
    srCount.textContent = `${options.itemName}: ${qty} in cart`
    if (prev !== qty) {
      if (on) roll(String(qty), prev > 0 ? Math.sign(qty - prev) : 0)
    }
    setHint(hintFor(qty))
    setWidth(qty)
    if (hadFocusInside && prev !== -1 && prev > 0 !== on)
      (on ? plus : add).focus({ preventScroll: true })
    if (withFly && prev !== -1 && qty > prev) fly(prev > 0 ? plus : add, qty)
  }

  const nudge = () => {
    if (reduced.matches) return
    count.animate(
      [
        { transform: 'none' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(-2px)' },
        { transform: 'none' },
      ],
      { duration: 320, easing: 'ease-out' },
    )
  }

  // Announce changes the visitor made, not the first paint.
  let announced = value()
  const announceChange = () => {
    const now = value()
    if (now === announced) return
    announce(
      now === 0
        ? `${options.itemName} removed from cart`
        : `${now} in cart${now >= options.max ? ', the maximum' : ''}`,
    )
    announced = now
  }

  const change = (next: number) => {
    next = clamp(next, options.max)
    const current = value()
    if (next === current) return
    if (options.quantity === undefined) {
      own = next
      render(next, next > current)
      announceChange()
    } else {
      pendingFly = next > current
      timers.push(window.setTimeout(() => (pendingFly = false), 600))
    }
    options.onQuantityChange?.(next)
  }

  const onAdd = () => change(Math.max(1, value() + 1))
  const onPlus = () => {
    if (value() >= options.max) {
      announce(`Maximum of ${options.max} reached`)
      nudge()
      return
    }
    change(value() + 1)
  }
  const onMinus = () => change(value() - 1)
  add.addEventListener('click', onAdd)
  plus.addEventListener('click', onPlus)
  minus.addEventListener('click', onMinus)

  root.dataset.init = '1'
  render(value(), false)
  requestAnimationFrame(() => requestAnimationFrame(() => alive && delete root.dataset.init))
  void document.fonts?.ready.then(() => alive && setWidth(shown)).catch(() => {})

  return {
    update(next: AddToCartOptions) {
      options = next
      const now = value()
      if (now !== shown) {
        render(now, pendingFly)
        pendingFly = false
        announceChange()
      } else {
        addText.textContent = labelText()
        setHint(hintFor(now))
        setWidth(now)
      }
    },
    destroy() {
      alive = false
      timers.forEach(clearTimeout)
      flights.forEach((f) => f.cancel())
      add.removeEventListener('click', onAdd)
      plus.removeEventListener('click', onPlus)
      minus.removeEventListener('click', onMinus)
      measureBox.remove()
    },
  }
}
