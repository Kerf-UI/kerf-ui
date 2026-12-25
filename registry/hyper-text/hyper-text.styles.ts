// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// why: a monospace face keeps every letter the same width, so the scramble never
// makes the line jump. Pass another font in `class` if you accept that.
// Kerf's touch: the text is red while it moves and eases back to ink once it lands.
// The core sets `data-scrambling` on the root; override it with `data-[scrambling]:text-…`.
export const hyperTextStyles = tv({
  slots: {
    root: 'text-foreground data-[scrambling]:text-primary inline-block font-mono text-4xl font-bold tracking-tight transition-colors duration-300',
    sr: 'sr-only',
    display: 'whitespace-pre-wrap',
  },
})
