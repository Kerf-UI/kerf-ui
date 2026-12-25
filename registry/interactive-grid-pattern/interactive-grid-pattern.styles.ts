// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const interactiveGridPatternStyles = tv({
  slots: {
    root: 'border-border absolute inset-0 size-full border contain-paint',
    square:
      'stroke-muted-foreground/30 hover:fill-primary/20 fill-transparent transition-[fill] duration-100 ease-in-out not-[&:hover]:duration-1000',
  },
})
