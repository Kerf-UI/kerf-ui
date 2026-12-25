import { tv } from 'tailwind-variants'

/**
 * The band, both shades and the marker are one element: the shades are its pseudo-elements,
 * stretched up and down to the box's edges, so the whole ruler moves with one transform.
 * The reading face is the site's when the theme scope has one, else the theme's sans.
 */
const CSS = `
.kerf-rr {
  font-family: var(--font-site, var(--font-sans)); font-size: 1.0625rem; line-height: 1.55; outline: none;
}
.kerf-rr:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.kerf-rr > p { margin: 0; }
.kerf-rr-ruler {
  position: absolute; left: 0; right: 0; top: 0; height: var(--kerf-rr-h, 1.55em); box-sizing: border-box; pointer-events: none; will-change: transform;
  border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
  background: linear-gradient(var(--primary), var(--primary)) left / 3px 100% no-repeat;
}
.kerf-rr-ruler::before, .kerf-rr-ruler::after {
  content: ""; position: absolute; left: 0; right: 0; height: var(--kerf-rr-rh, 100vh); background: var(--background); opacity: var(--kerf-rr-dim, .78);
}
.kerf-rr-ruler::before { bottom: calc(100% + 1px); }
.kerf-rr-ruler::after { top: calc(100% + 1px); }
`

export const stylesheet = { id: 'kerf-reading-ruler', css: CSS }

export const readingRulerStyles = tv({ base: 'kerf-rr relative overflow-hidden text-foreground' })
