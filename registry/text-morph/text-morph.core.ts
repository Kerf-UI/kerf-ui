// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// The engine behind both the React and the Svelte component: no framework code.

export type TextMorphOptions = {
  /** The text to show. Change it and the letters shared with the old text slide to their new place. */
  text: string
  /** Time the letters take to settle, in milliseconds. */
  duration: number
}

type Letter = { key: string; char: string; el: HTMLSpanElement }

/** A damped spring as a `linear()` easing: it settles within the duration, with a hint of overshoot. */
const easings = new Map<number, string>()
function springEasing(duration: number) {
  let cached = easings.get(duration)
  if (!cached) easings.set(duration, (cached = buildEasing(duration)))
  return cached
}

function buildEasing(duration: number) {
  if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) {
    return 'cubic-bezier(0.3, 1.2, 0.5, 1)'
  }
  const zeta = 0.65
  const omega = 4.6 / (zeta * (duration / 1000))
  const damped = omega * Math.sqrt(1 - zeta * zeta)
  const steps = 36
  const points: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * (duration / 1000)
    const x =
      1 -
      Math.exp(-zeta * omega * t) *
        (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
    points.push((i === steps ? 1 : x).toFixed(4))
  }
  return `linear(${points.join(', ')})`
}

/**
 * Draws `text` into `display` as one span per letter and, when the text changes, slides every
 * letter that exists in both the old and the new text to its new place (FLIP: measure, move the
 * letter back with a transform, let it travel). Letters that are not shared fade out where they
 * were, new ones fade in. A letter matches the same letter (any case) in the same occurrence
 * order, so "Hello" → "Hallo" keeps its H, l, l and o. Under reduced motion the text just changes.
 */
export function createTextMorph(
  root: HTMLElement,
  display: HTMLElement,
  initial: TextMorphOptions,
) {
  let options = initial
  let letters: Letter[] = []
  let text = ''
  const leaving = new Set<HTMLElement>()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const make = (char: string) => {
    const el = document.createElement('span')
    el.className = 'kerf-tm-char'
    el.textContent = char
    return el
  }

  function keysOf(value: string) {
    const seen: Record<string, number> = {}
    return Array.from(value).map((char) => {
      const lower = char.toLowerCase()
      seen[lower] = (seen[lower] ?? 0) + 1
      return { char, key: `${lower}${seen[lower]}` }
    })
  }

  function render(value: string) {
    const next = keysOf(value)
    // The first frame, or a change nobody sees: no travelling, just the new letters.
    for (const el of leaving) el.remove()
    leaving.clear()
    display.replaceChildren()
    letters = next.map(({ char, key }) => ({ char, key, el: make(char) }))
    display.append(...letters.map((l) => l.el))
    text = value
  }

  function morph(value: string) {
    const rootRect = root.getBoundingClientRect()
    // The root may sit in a zoomed or scaled container: measure on screen, write in its own pixels.
    const scale = rootRect.width / root.offsetWidth || 1
    const displayRect = display.getBoundingClientRect()

    // First: where every letter is right now, even halfway through a previous move.
    const first = new Map(
      letters.map((l) => [
        l.el,
        {
          rect: l.el.getBoundingClientRect(),
          // why: a computed-style read forces style recalculation; only a letter mid-fade needs it.
          opacity: l.el.getAnimations().length ? Number(getComputedStyle(l.el).opacity) : 1,
        },
      ]),
    )
    for (const l of letters) l.el.getAnimations().forEach((a) => a.cancel())

    const oldByKey = new Map(letters.map((l) => [l.key, l]))
    const next: Letter[] = []
    for (const { char, key } of keysOf(value)) {
      const kept = oldByKey.get(key)
      if (kept) {
        oldByKey.delete(key)
        if (kept.char !== char) {
          kept.char = char
          kept.el.textContent = char
        }
        next.push(kept)
      } else {
        const letter = { char, key, el: make(char) }
        next.push(letter)
      }
    }

    // Letters that are gone stop taking room: they stay where they were and fade out.
    const duration = options.duration
    for (const l of oldByKey.values()) {
      const { rect, opacity } = first.get(l.el)!
      Object.assign(l.el.style, {
        position: 'absolute',
        left: `${(rect.left - displayRect.left) / scale}px`,
        top: `${(rect.top - displayRect.top) / scale}px`,
        pointerEvents: 'none',
      })
      leaving.add(l.el)
      const fade = l.el.animate([{ opacity }, { opacity: 0 }], {
        duration: Math.min(duration * 0.5, 240),
        easing: 'ease-out',
        fill: 'forwards',
      })
      fade.onfinish = () => {
        l.el.remove()
        leaving.delete(l.el)
      }
    }

    display.append(...next.map((l) => l.el))

    // Last: where they ended up. Invert, then play.
    const easing = springEasing(duration)
    for (const l of next) {
      const before = first.get(l.el)
      if (!before) {
        l.el.animate(
          [
            { opacity: 0, transform: 'scale(0.7)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: duration * 0.8, easing, fill: 'backwards' },
        )
        continue
      }
      const rect = l.el.getBoundingClientRect()
      const dx = (before.rect.left - rect.left) / scale
      const dy = (before.rect.top - rect.top) / scale
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && before.opacity > 0.99) continue
      l.el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)`, opacity: before.opacity },
          { transform: 'none', opacity: 1 },
        ],
        { duration, easing },
      )
    }

    letters = next
    text = value
  }

  function update(next: TextMorphOptions) {
    options = next
    if (next.text === text) return
    if (reduced.matches) render(next.text)
    else morph(next.text)
  }

  render(initial.text)
  root.dataset.ready = ''

  return {
    update,
    destroy() {
      for (const l of letters) l.el.getAnimations().forEach((a) => a.cancel())
      for (const el of leaving) el.remove()
      leaving.clear()
      display.replaceChildren()
      delete root.dataset.ready
    },
  }
}
