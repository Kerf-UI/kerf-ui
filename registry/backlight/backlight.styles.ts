// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const backlightStyles = tv({
  slots: {
    root: 'relative isolate [contain:style]',
    // why: the filter draws the glow outside the box, so the box must not clip it.
    content: 'overflow-visible',
  },
})

/** The filter's parameters, in one place so both frameworks build the same SVG. */
export function backlightFilter(blur: number, saturation: number, glow: number) {
  return {
    blur: Math.max(0, blur),
    saturation: Math.max(0, saturation),
    glow: Math.min(1, Math.max(0, glow)),
  }
}
