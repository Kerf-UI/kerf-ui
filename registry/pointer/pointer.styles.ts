// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const pointerStyles = tv({
  slots: {
    // Position is a transform set by the core; scale and opacity are the pop in and out.
    root: [
      'pointer-events-none fixed top-0 right-auto bottom-auto left-0 z-50 scale-0 text-foreground opacity-0',
      // The core opens it as a popover: these undo the browser's own popover look.
      'm-0 overflow-visible border-0 bg-transparent p-0',
      'will-change-transform transition-[scale,opacity] duration-150 ease-in',
      'data-active:scale-100 data-active:opacity-100 data-active:duration-200 data-active:ease-[cubic-bezier(.3,1.5,.4,1)]',
      // Pressing squeezes it, like every Kerf button.
      'data-active:data-pressed:scale-[.94]',
      'motion-reduce:transition-none',
    ],
    // Fill follows the text colour, the outline follows the ground: legible on both themes.
    arrow: '-rotate-70 fill-current stroke-background',
  },
})
