// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.

/** Drawing size of the frame, in SVG units. */
export const VIEWBOX = '0 0 433 882'
export const RATIO = '433 / 882'

// The screen hole inside the frame. The screen layer is placed with the same numbers.
const SCREEN = { x: 21.25, y: 19.25, w: 389.5, h: 843.5, r: 52 }
const pct = (n: number, of: number) => `${(n / of) * 100}%`
export const screenBox = {
  left: pct(SCREEN.x, 433),
  top: pct(SCREEN.y, 882),
  width: pct(SCREEN.w, 433),
  height: pct(SCREEN.h, 882),
  borderRadius: `${pct(SCREEN.r, SCREEN.w)} / ${pct(SCREEN.r, SCREEN.h)}`,
}

const SCREEN_PATH =
  'M21.25 75C21.25 44.2101 46.2101 19.25 77 19.25H355C385.79 19.25 410.75 44.2101 410.75 75V807C410.75 837.79 385.79 862.75 355 862.75H77C46.2101 862.75 21.25 837.79 21.25 807V75Z'

/** The near-black of real device glass, derived from the theme so it is never pure black. */
const ink = 'fill-[color-mix(in_oklab,var(--foreground)_6%,black)]'

/** The metal rim: lighter than the border so the phone reads on a dark page too. */
const metal = 'fill-[color-mix(in_oklab,var(--muted-foreground)_45%,var(--border))]'

/** SVG paths of the frame. `hole` paths are cut out with the even-odd rule so the screen shows through. */
export const frame = {
  /** Thin metal edge, with the screen cut out. */
  edge: {
    d: `M2 73C2 32.6832 34.6832 0 75 0H357C397.317 0 430 32.6832 430 73V809C430 849.317 397.317 882 357 882H75C34.6832 882 2 849.317 2 809V73Z ${SCREEN_PATH}`,
    class: metal,
  },
  /** Glass bezel around the screen. */
  bezel: {
    d: `M6 74C6 35.3401 37.3401 4 76 4H356C394.66 4 426 35.3401 426 74V808C426 846.66 394.66 878 356 878H76C37.3401 878 6 846.66 6 808V74Z ${SCREEN_PATH}`,
    class: ink,
  },
  buttons: [
    'M0 171C0 170.448 0.447715 170 1 170H3V204H1C0.447715 204 0 203.552 0 203V171Z',
    'M1 234C1 233.448 1.44772 233 2 233H3.5V300H2C1.44772 300 1 299.552 1 299V234Z',
    'M1 319C1 318.448 1.44772 318 2 318H3.5V385H2C1.44772 385 1 384.552 1 384V319Z',
    'M430 279H432C432.552 279 433 279.448 433 280V384C433 384.552 432.552 385 432 385H430V279Z',
  ],
  island:
    'M154 48.5C154 38.2827 162.283 30 172.5 30H259.5C269.717 30 278 38.2827 278 48.5C278 58.7173 269.717 67 259.5 67H172.5C162.283 67 154 58.7173 154 48.5Z',
  lensRing:
    'M249 48.5C249 42.701 253.701 38 259.5 38C265.299 38 270 42.701 270 48.5C270 54.299 265.299 59 259.5 59C253.701 59 249 54.299 249 48.5Z',
  lens: 'M254 48.5C254 45.4624 256.462 43 259.5 43C262.538 43 265 45.4624 265 48.5C265 51.5376 262.538 54 259.5 54C256.462 54 254 51.5376 254 48.5Z',
}

export const iphoneStyles = tv({
  slots: {
    root: 'relative inline-block w-full align-middle leading-none',
    screen:
      'absolute z-0 overflow-hidden [contain:paint] bg-background text-foreground [container-type:inline-size]',
    media: 'block size-full object-cover object-top',
    svg: 'pointer-events-none absolute inset-0 z-10 size-full',
    buttons: metal,
    island: ink,
    lensRing: 'fill-border',
    lens: 'fill-primary/70',
  },
})
