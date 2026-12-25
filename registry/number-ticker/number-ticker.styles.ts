// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Tabular figures keep every digit the same width, so the number does not jitter while it counts.
 * Kerf's touch: the digits are red while they move and ease back to ink once they land. The core
 * sets `data-counting` on the digits; the text colour you set on the component shows again once
 * they land. To tint the count differently, pass `[&_[data-counting]]:text-…`.
 */
export const numberTickerStyles = tv({
  slots: {
    root: 'inline-block tabular-nums',
    digits: 'transition-colors duration-500 data-[counting]:text-primary',
    sr: 'sr-only',
  },
})
