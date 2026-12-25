// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const animatedBeamStyles = tv({
  slots: {
    root: 'pointer-events-none absolute top-0 left-0',
    // The colours come from props (defaults are theme tokens), set as inline styles.
    track: 'fill-none',
    beam: 'fill-none',
  },
})

/** The four stops of the beam: a bright head in `start`, fading out through `stop`. */
export const beamStops = [
  { offset: '0%', color: 'start', opacity: 0 },
  { offset: '0%', color: 'start', opacity: 1 },
  { offset: '32.5%', color: 'stop', opacity: 1 },
  { offset: '100%', color: 'stop', opacity: 0 },
] as const
