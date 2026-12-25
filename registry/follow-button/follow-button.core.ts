// The engine behind both the React and the Svelte component: no framework code.

export type FollowButtonOptions = {
  /** Controlled state. Leave it out to let the button keep its own. */
  following?: boolean
  /** The starting state when uncontrolled. */
  defaultFollowing: boolean
  /**
   * Called with the state the visitor asked for. Return a promise and the button
   * morphs at once, waits, and springs back with "Try again" if it rejects.
   */
  onFollowingChange?: (next: boolean) => void | Promise<unknown>
  label: string
  followingLabel: string
  unfollowLabel: string
  /** Who it is, for screen readers. */
  name?: string
  /** Followers, not counting the visitor. One is added while following. */
  count?: number
}

type Look = 'idle' | 'following' | 'unfollow' | 'retry'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'
const RETRY = 'Try again'
/** How long "Following" stays put after a press before it may offer "Unfollow". */
const HOLD = 1100

const isThenable = (v: unknown): v is PromiseLike<unknown> =>
  !!v && typeof (v as PromiseLike<unknown>).then === 'function'

/** Drives the markup the wrappers render. Nothing re-renders in the framework. */
export function createFollowButton(root: HTMLElement, initial: FollowButtonOptions) {
  let options = initial
  const btn = root.querySelector<HTMLButtonElement>('.kerf-fb-btn')!
  const status = root.querySelector<HTMLElement>('.kerf-fb-sr')!
  const roll = root.querySelector<HTMLElement>('.kerf-fb-roll')
  const unit = root.querySelector<HTMLElement>('.kerf-fb-unit')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const measureBox = document.createElement('span')
  measureBox.className = 'kerf-fb-measure'
  measureBox.setAttribute('aria-hidden', 'true')
  root.append(measureBox)

  let textEl = btn.querySelector<HTMLElement>('.kerf-fb-text')!
  let numEl = roll?.querySelector<HTMLElement>('.kerf-fb-num') ?? null
  let own = options.defaultFollowing
  let pending: boolean | null = null
  let failed = false
  let hover = false
  let focus = false
  let hold = false
  let shownLook: Look | null = null
  let shownText = ''
  let shownCount = ''
  const widths: Partial<Record<Look, number>> = {}
  let holdTimer = 0
  let failTimer = 0
  let shakeFrame = 0
  let alive = true
  let lastPress = -Infinity

  const committed = () => options.following ?? own
  const following = () => (pending !== null ? pending : committed())
  const lookNow = (): Look =>
    failed
      ? 'retry'
      : !following()
        ? 'idle'
        : hover || focus
          ? hold || pending !== null
            ? 'following'
            : 'unfollow'
          : 'following'
  const labelFor = (look: Look) =>
    look === 'idle'
      ? options.label
      : look === 'following'
        ? options.followingLabel
        : look === 'unfollow'
          ? options.unfollowLabel
          : RETRY
  const nameFor = (look: Look) => {
    const who = options.name ? ` ${options.name}` : ''
    return look === 'following'
      ? `${options.followingLabel}${who}. Press to unfollow`
      : `${labelFor(look)}${who}`
  }

  // Every look's width, measured on a hidden copy of the button (and again once fonts load).
  const measure = () => {
    for (const look of ['idle', 'following', 'unfollow', 'retry'] as const) {
      const clone = btn.cloneNode(true) as HTMLElement
      clone.dataset.look = look
      clone.removeAttribute('data-pending')
      clone.removeAttribute('data-press')
      clone.style.width = ''
      clone.style.translate = ''
      clone.querySelector('.kerf-fb-text')!.textContent = labelFor(look)
      measureBox.replaceChildren(clone)
      widths[look] = Math.ceil(clone.offsetWidth)
    }
    measureBox.replaceChildren()
    if (shownLook) btn.style.width = `${widths[shownLook]}px`
  }

  const announce = (text: string) => {
    const el = document.createElement('span')
    el.textContent = text
    status.replaceChildren(el)
  }

  const setCount = () => {
    if (options.count === undefined || !numEl) return
    const n = options.count + (following() ? 1 : 0)
    const text = n.toLocaleString('en')
    if (text === shownCount) return
    const prev = shownCount === '' ? null : Number(shownCount.replace(/,/g, ''))
    shownCount = text
    if (unit) unit.textContent = n === 1 ? 'follower' : 'followers'
    const old = numEl
    const next = document.createElement('span')
    next.className = 'kerf-fb-num'
    next.textContent = text
    roll!.append(next)
    numEl = next
    if (prev === null || reduced.matches) {
      old.remove()
      return
    }
    const dir = n > prev ? 1 : -1
    old.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${-dir * 100}%)`, opacity: 0 },
      ],
      { duration: 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' },
    ).onfinish = () => old.remove()
    next.animate(
      [
        { transform: `translateY(${dir * 100}%)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 460, easing: SPRING },
    )
  }

  const apply = () => {
    const look = lookNow()
    if (look !== shownLook) {
      shownLook = look
      btn.dataset.look = look
      btn.style.width = `${widths[look] ?? ''}${widths[look] ? 'px' : ''}`
      const text = labelFor(look)
      if (text !== shownText) {
        shownText = text
        const el = document.createElement('span')
        el.className = 'kerf-fb-text'
        el.textContent = text
        textEl.replaceWith(el)
        textEl = el
      }
    }
    btn.toggleAttribute('data-pending', pending !== null)
    if (pending !== null) btn.setAttribute('aria-busy', 'true')
    else btn.removeAttribute('aria-busy')
    btn.setAttribute('aria-label', nameFor(look))
    setCount()
  }

  // A head-shake: x = A·e^(−t/τ)·sin(ωt). Hard at first, dying out.
  const shake = () => {
    if (reduced.matches) return
    cancelAnimationFrame(shakeFrame)
    const t0 = performance.now()
    const step = (now: number) => {
      const t = (now - t0) / 1000
      btn.style.translate = `${(9 * Math.exp(-t * 7.5) * Math.sin(t * Math.PI * 14)).toFixed(2)}px 0`
      if (t < 0.6 && alive) shakeFrame = requestAnimationFrame(step)
      else btn.style.translate = ''
    }
    shakeFrame = requestAnimationFrame(step)
  }

  const press = () => {
    if (pending !== null) return // no double submits
    lastPress = performance.now()
    clearTimeout(failTimer)
    failed = false
    const next = !following()
    clearTimeout(holdTimer)
    hold = next
    if (next) holdTimer = window.setTimeout(() => ((hold = false), apply()), HOLD)

    const result = options.onFollowingChange?.(next)
    if (!isThenable(result)) {
      if (options.following === undefined) own = next
      apply()
      announce(next ? `Following${options.name ? ` ${options.name}` : ''}` : 'Unfollowed')
      return
    }
    pending = next
    apply()
    announce(next ? 'Following…' : 'Unfollowing…')
    result.then(
      () => {
        if (!alive) return
        pending = null
        if (options.following === undefined) own = next
        apply()
        announce(next ? `Following${options.name ? ` ${options.name}` : ''}` : 'Unfollowed')
      },
      () => {
        if (!alive) return
        pending = null
        hold = false
        if (next) {
          failed = true
          failTimer = window.setTimeout(() => ((failed = false), apply()), 2400)
        }
        apply()
        shake()
        announce(next ? "Couldn't follow. Try again." : "Couldn't unfollow. Still following.")
      },
    )
  }

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    hover = true
    apply()
  }
  const onLeave = () => {
    hover = false
    apply()
  }
  const onFocus = () => {
    focus = btn.matches(':focus-visible')
    apply()
  }
  const onBlur = () => {
    focus = false
    apply()
  }
  btn.addEventListener('click', press)
  btn.addEventListener('pointerenter', onEnter)
  btn.addEventListener('pointerleave', onLeave)
  btn.addEventListener('focus', onFocus)
  btn.addEventListener('blur', onBlur)

  root.dataset.init = '1'
  measure()
  apply()
  requestAnimationFrame(() => requestAnimationFrame(() => alive && delete root.dataset.init))
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})

  return {
    update(next: FollowButtonOptions) {
      const labelsChanged =
        next.label !== options.label ||
        next.followingLabel !== options.followingLabel ||
        next.unfollowLabel !== options.unfollowLabel
      const was = following()
      options = next
      if (labelsChanged) {
        measure()
        shownText = ''
        shownLook = null
      }
      apply()
      if (following() !== was && pending === null && performance.now() - lastPress > 1500) {
        announce(following() ? 'Following' : 'Unfollowed')
      }
    },
    destroy() {
      alive = false
      clearTimeout(holdTimer)
      clearTimeout(failTimer)
      cancelAnimationFrame(shakeFrame)
      btn.removeEventListener('click', press)
      btn.removeEventListener('pointerenter', onEnter)
      btn.removeEventListener('pointerleave', onLeave)
      btn.removeEventListener('focus', onFocus)
      btn.removeEventListener('blur', onBlur)
      measureBox.remove()
    },
  }
}
