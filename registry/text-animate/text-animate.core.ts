// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type TextAnimateBy = 'text' | 'word' | 'character' | 'line'

export const TEXT_ANIMATIONS = [
  'fadeIn',
  'blurIn',
  'blurInUp',
  'blurInDown',
  'slideUp',
  'slideDown',
  'slideLeft',
  'slideRight',
  'scaleUp',
  'scaleDown',
  'rotateIn',
] as const

export type TextAnimation = (typeof TEXT_ANIMATIONS)[number]

/** Pause between two segments, per unit, when `stagger` is not given. */
export const DEFAULT_STAGGER: Record<TextAnimateBy, number> = {
  text: 0,
  word: 70,
  character: 28,
  line: 140,
}

export type TextToken =
  | { kind: 'space'; text: string }
  | { kind: 'segment'; text: string; index: number }
  | { kind: 'word'; chars: { text: string; index: number }[] }

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

function graphemes(text: string): string[] {
  return segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text)
}

/**
 * Cuts the text into the pieces that animate. Whitespace stays plain text so the
 * line still wraps between words; the letters of a word stay together so it never
 * breaks in the middle.
 */
export function splitText(text: string, by: TextAnimateBy): TextToken[] {
  if (by === 'text') return text ? [{ kind: 'segment', text, index: 0 }] : []
  if (by === 'line') {
    return text
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line, index) => ({ kind: 'segment', text: line, index }))
  }
  const tokens: TextToken[] = []
  let index = 0
  for (const part of text.split(/(\s+)/)) {
    if (part === '') continue
    if (/^\s+$/.test(part)) {
      tokens.push({ kind: 'space', text: part })
    } else if (by === 'word') {
      tokens.push({ kind: 'segment', text: part, index: index++ })
    } else {
      tokens.push({
        kind: 'word',
        chars: graphemes(part).map((char) => ({ text: char, index: index++ })),
      })
    }
  }
  return tokens
}

export type TextAnimateOptions = {
  /** Wait for the text to scroll into view before animating. */
  startOnView: boolean
  /** Animate only the first time it is seen; otherwise it replays on every return. */
  once: boolean
}

/**
 * Reveals the text by setting `data-state="show"` on `root`; the animation itself
 * is CSS. Calls to `replay()` run it again from the start.
 */
export function createTextAnimate(root: HTMLElement, initial: TextAnimateOptions) {
  let options = initial
  let observer: IntersectionObserver | undefined
  let frame = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const show = () => root.setAttribute('data-state', 'show')
  const hide = () => root.setAttribute('data-state', 'hidden')

  function observe() {
    observer?.disconnect()
    observer = undefined
    cancelAnimationFrame(frame)
    if (reduced.matches || !options.startOnView) {
      // why: one frame in the hidden state first, so the reveal is seen from its start.
      hide()
      frame = requestAnimationFrame(show)
      return
    }
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show()
          if (options.once) observer?.disconnect()
        } else if (!options.once) {
          hide()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(root)
  }

  observe()

  return {
    update(next: TextAnimateOptions) {
      const changed = next.startOnView !== options.startOnView || next.once !== options.once
      options = next
      if (changed) observe()
    },
    replay() {
      hide()
      // why: a reflow between the two states restarts the CSS animation.
      void root.offsetWidth
      frame = requestAnimationFrame(show)
    },
    destroy() {
      observer?.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
