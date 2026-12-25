// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const retroGridStyles = tv({
  base: [
    'pointer-events-none absolute isolate size-full overflow-hidden',
    'after:absolute after:inset-0 after:z-2 after:bg-linear-to-t after:from-background after:to-transparent after:to-90%',
  ],
})
