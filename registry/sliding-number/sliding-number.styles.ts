// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

// why: each digit column animates ONE registered number, --kerf-sn-p (the digit's place value
// before the modulo, i.e. floor(value / 10^place)). Every cell of the strip derives its own
// position from it with mod(), so a 9 → 0 roll goes forward by one step instead of spinning back,
// and no JavaScript runs in the browser. The easing is Kerf's overshoot spring: the strip settles
// with a small bounce. Each column is contained, so a slide repaints only that column.
const CSS = `
@property --kerf-sn-p {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}
.kerf-sn-col {
  contain: layout paint style;
  transition: --kerf-sn-p var(--kerf-sn-duration, 600ms) cubic-bezier(0.3, 1.3, 0.4, 1);
}
.kerf-sn-cell {
  transform: translateY(calc((mod(var(--kerf-sn-n) - var(--kerf-sn-p) + 5, 10) - 5) * 100%));
}
@media (prefers-reduced-motion: reduce) {
  .kerf-sn-col { transition: none; }
}
`

/** Rendered by the component itself, so it also works without client JavaScript. */
export const stylesheet = { id: 'kerf-sliding-number', css: CSS }

export const slidingNumberStyles = tv({
  slots: {
    root: 'inline-flex items-baseline leading-[1.25] tabular-nums',
    // The invisible 0 gives the column its width and its baseline; the cells slide over it.
    col: 'kerf-sn-col relative inline-block overflow-y-clip mask-[linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]',
    cell: 'kerf-sn-cell absolute inset-0 text-center',
    gap: 'whitespace-pre',
    sr: 'sr-only',
  },
})

export const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const

export type SlidingNumberFormat = {
  /** Digits after the separator. Fixed, so the width never jumps while the value changes. */
  decimals?: number
  /** Minimum digits before the separator; shorter numbers get leading zeros. */
  minDigits?: number
  decimalSeparator?: string
  /** Put this between groups of three integer digits, e.g. ",". */
  groupSeparator?: string
}

export type SlidingNumberPart =
  { kind: 'digit'; key: string; place: number } | { kind: 'text'; key: string; text: string }

/**
 * Splits a value into what is drawn, from left to right. A digit's `place` is
 * floor(|value| / 10^k) with the decimals shifted in, so it moves by whole steps as the value does.
 */
export function slidingNumberParts(
  value: number,
  { decimals = 0, minDigits = 1, decimalSeparator = '.', groupSeparator = '' }: SlidingNumberFormat,
) {
  const safe = Number.isFinite(value) ? value : 0
  const scaled = Math.round(Math.abs(safe) * 10 ** decimals)
  const count = Math.max(String(scaled).length, minDigits + decimals)
  const negative = safe < 0 && scaled > 0
  const parts: SlidingNumberPart[] = []

  if (negative) parts.push({ kind: 'text', key: 'sign', text: '-' })
  for (let k = count - 1; k >= 0; k--) {
    parts.push({ kind: 'digit', key: `d${k}`, place: Math.floor(scaled / 10 ** k) })
    if (k === decimals && decimals > 0) {
      parts.push({ kind: 'text', key: 'dot', text: decimalSeparator })
    } else if (groupSeparator && k > decimals && (k - decimals) % 3 === 0) {
      parts.push({ kind: 'text', key: `g${k}`, text: groupSeparator })
    }
  }

  const integer = String(Math.floor(scaled / 10 ** decimals)).padStart(minDigits, '0')
  const grouped = groupSeparator ? integer.replace(/\B(?=(\d{3})+$)/g, groupSeparator) : integer
  const fraction = decimals ? String(scaled % 10 ** decimals).padStart(decimals, '0') : ''
  const text = `${negative ? '-' : ''}${grouped}${decimals ? decimalSeparator + fraction : ''}`
  return { parts, text }
}
