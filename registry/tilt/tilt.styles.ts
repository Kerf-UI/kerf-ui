// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

/**
 * The root is the still hit area (it carries the perspective); the inner box is what turns. The
 * core writes the rotation on the inner box and three custom properties on it: --tilt-gx and
 * --tilt-gy (where the glare sits, in %) and --tilt-glare (how present it is, 0 to 1).
 */
export const tiltStyles = tv({
  slots: {
    root: 'relative block',
    inner: 'relative h-full w-full rounded-[inherit] [transform-style:preserve-3d]',
    // A glare is light, so it stays white on both themes; it needs a card with some tone to show.
    glare:
      'pointer-events-none absolute inset-0 rounded-[inherit] opacity-(--tilt-glare,0) [background:radial-gradient(circle_at_var(--tilt-gx,50%)_var(--tilt-gy,50%),rgb(255_255_255/0.3),transparent_55%)] [transform:translateZ(1px)]',
  },
})
