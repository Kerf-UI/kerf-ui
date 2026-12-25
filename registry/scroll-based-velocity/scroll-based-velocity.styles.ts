// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const scrollVelocityStyles = tv({
  slots: {
    root: 'w-full overflow-hidden whitespace-nowrap [contain:paint]',
    track: 'inline-flex transform-gpu items-center will-change-transform select-none',
    block: 'inline-flex shrink-0 items-center',
  },
  variants: {
    // The row fades out at both ends, so it sits on any background without an overlay.
    fade: {
      true: {
        root: '[-webkit-mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)] [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]',
      },
    },
  },
  defaultVariants: { fade: true },
})
