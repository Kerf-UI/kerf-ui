// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const scrollProgressStyles = tv({
  base: 'from-primary to-highlight pointer-events-none block h-[3px] w-full origin-left [transform:scaleX(0)] bg-linear-to-r will-change-transform',
  variants: {
    // The page: pinned to the top of the viewport. Anything else: pinned to the top of its scroller.
    position: {
      window: 'fixed inset-x-0 top-0 z-50',
      sticky: 'sticky top-0 z-10 -mb-[3px]',
    },
  },
  defaultVariants: { position: 'window' },
})
