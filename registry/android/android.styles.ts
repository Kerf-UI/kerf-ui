// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.

/** Drawing size of the frame, in SVG units. */
export const VIEWBOX = '0 0 380 830'
export const RATIO = '380 / 830'

// The screen hole inside the frame. The screen layer is placed with the same numbers.
const SCREEN = { x: 9.25, y: 14.25, w: 359.5, h: 799.5, r: 32 }
const pct = (n: number, of: number) => `${(n / of) * 100}%`
export const screenBox = {
  left: pct(SCREEN.x, 380),
  top: pct(SCREEN.y, 830),
  width: pct(SCREEN.w, 380),
  height: pct(SCREEN.h, 830),
  borderRadius: `${pct(SCREEN.r, SCREEN.w)} / ${pct(SCREEN.r, SCREEN.h)}`,
}

const SCREEN_PATH =
  'M9.25 48C9.25 29.3604 24.3604 14.25 43 14.25H335C353.64 14.25 368.75 29.3604 368.75 48V780C368.75 798.64 353.64 813.75 335 813.75H43C24.3604 813.75 9.25 798.64 9.25 780V48Z'

/** The near-black of real device glass, derived from the theme so it is never pure black. */
const ink = 'fill-[color-mix(in_oklab,var(--foreground)_6%,black)]'

/** The metal rim: lighter than the border so the phone reads on a dark page too. */
const metal = 'fill-[color-mix(in_oklab,var(--muted-foreground)_45%,var(--border))]'

/** SVG paths of the frame. The screen is cut out with the even-odd rule so it shows through. */
export const frame = {
  /** Thin metal edge, with the screen cut out. */
  edge: {
    d: `M0 42C0 18.8041 18.804 0 42 0H336C359.196 0 378 18.804 378 42V788C378 811.196 359.196 830 336 830H42C18.804 830 0 811.196 0 788V42Z ${SCREEN_PATH}`,
    class: metal,
  },
  /** Glass bezel around the screen. */
  bezel: {
    d: `M2 43C2 22.0132 19.0132 5 40 5H338C358.987 5 376 22.0132 376 43V787C376 807.987 358.987 825 338 825H40C19.0132 825 2 807.987 2 787V43Z ${SCREEN_PATH}`,
    class: ink,
  },
  buttons: [
    'M376 153H378C379.105 153 380 153.895 380 155V249C380 250.105 379.105 251 378 251H376V153Z',
    'M376 301H378C379.105 301 380 301.895 380 303V351C380 352.105 379.105 353 378 353H376V301Z',
  ],
  camera: { cx: 189, cy: 28, r: 9 },
  lens: { cx: 189, cy: 28, r: 4 },
}

export const androidStyles = tv({
  slots: {
    root: 'relative inline-block w-full align-middle leading-none',
    screen:
      'absolute z-0 overflow-hidden [contain:paint] bg-background text-foreground [container-type:inline-size]',
    media: 'block size-full object-cover object-top',
    svg: 'pointer-events-none absolute inset-0 z-10 size-full',
    buttons: metal,
    camera: ink,
    lens: 'fill-primary/70',
  },
})
