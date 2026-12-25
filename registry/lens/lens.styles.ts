// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The lens is a second copy of the content, scaled up around the pointer and cut to a circle
 * with a clip path. The core writes custom properties on the root: --lens-x, --lens-y, --lens-r
 * (the current radius) and --lens-s (that radius as a share of the full one) every frame, and
 * --lens-zoom and --lens-size when the props change. The rim only moves and scales: no layout.
 */
export const lensStyles = tv({
  slots: {
    root: 'group relative block touch-pan-y overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    layer:
      'pointer-events-none absolute inset-0 overflow-hidden [clip-path:circle(var(--lens-r,0px)_at_var(--lens-x,0px)_var(--lens-y,0px))]',
    zoomed:
      'absolute inset-0 [transform-origin:var(--lens-x,0px)_var(--lens-y,0px)] [transform:scale(var(--lens-zoom,1))]',
    // A thin rim, so the edge of the lens reads on a flat or busy picture alike. Kerf's touch:
    // the rim turns red while the keyboard is driving the lens, the one state that needs a cue.
    rim: 'border-foreground/30 ring-background/50 pointer-events-none absolute top-0 left-0 rounded-full border shadow-lg ring-1 transition-[border-color] duration-150 group-focus-visible:border-primary [width:var(--lens-size,160px)] [height:var(--lens-size,160px)] [transform:translate(calc(var(--lens-x,0px)_-_var(--lens-size,160px)/2),calc(var(--lens-y,0px)_-_var(--lens-size,160px)/2))_scale(var(--lens-s,0))]',
  },
})
