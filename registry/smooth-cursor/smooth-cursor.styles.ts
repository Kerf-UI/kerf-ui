// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const smoothCursorStyles = tv({
  slots: {
    // `will-change` only while the cursor is on screen; the core toggles `data-active` and `data-pressed`.
    // The core opens it as a popover: margin to padding undo the browser's own popover look.
    root: [
      'pointer-events-none fixed top-0 right-auto bottom-auto left-0 z-50 opacity-0 transition-opacity duration-150 data-active:opacity-100 data-active:will-change-transform motion-reduce:hidden',
      'm-0 overflow-visible border-0 bg-transparent p-0 text-inherit',
    ],
    // The arrow takes the theme: ink with a ground-coloured outline reads on both. Kerf's touch:
    // it turns red only while a button is held, the one moment that means "now".
    arrow:
      'fill-foreground stroke-background drop-shadow-sm transition-[fill] duration-150 [[data-pressed]_&]:fill-primary',
  },
})
