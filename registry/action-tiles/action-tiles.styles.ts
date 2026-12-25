import { tv } from 'tailwind-variants'

/** The stylesheet the classes below belong to. Added to the document once, on first import. */
const CSS = `
.kerf-at-root {
  --at-tile: var(--foreground); --at-dim: color-mix(in srgb, var(--background) 55%, var(--foreground));
  --at-spring: cubic-bezier(.3,1.4,.5,1);
  display: grid; grid-template-columns: 1fr 1fr; gap: 9px; width: 361px; color: var(--background); font-family: inherit; font-weight: 500;
  -webkit-font-smoothing: antialiased; user-select: none; -webkit-user-select: none;
}
.kerf-at-root[data-live="false"] * { animation-play-state: paused !important; }
.kerf-at-tile { position: relative; height: 136px; margin: 0; padding: 0; border: 0; border-radius: var(--at-radius); background: var(--at-tile); color: inherit; font: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; transition: transform 420ms var(--at-spring), background-color 300ms; }
.kerf-at-tile:active, .kerf-at-tile[data-dip="true"] { transform: scale(.955); transition-duration: 100ms; background: color-mix(in srgb, var(--at-tile) 92%, var(--background)); }
.kerf-at-tile:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.kerf-at-tile-in { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }

/* the arrow lives in a round window: it leaves through one side and comes back through the other */
.kerf-at-arrow { display: grid; place-items: center; width: 44px; height: 44px; overflow: hidden; border-radius: 50%; margin-bottom: 2px; }
.kerf-at-arrow svg { fill: none; stroke: currentColor; stroke-width: 1.45; stroke-linecap: round; stroke-linejoin: round; display: block; }
.kerf-at-fly[data-way="withdraw"] { animation: kerf-at-fly-up 620ms both; }
.kerf-at-fly[data-way="request"] { animation: kerf-at-fly-down 620ms both; }
@keyframes kerf-at-fly-up {
  0% { transform: translate(0, 0); animation-timing-function: cubic-bezier(.5,0,.9,.4); }
  38% { transform: translate(34px, -34px); }
  38.1% { transform: translate(-34px, 34px); animation-timing-function: cubic-bezier(.2,1.5,.4,1); }
  100% { transform: translate(0, 0); }
}
@keyframes kerf-at-fly-down {
  0% { transform: translate(0, 0); animation-timing-function: cubic-bezier(.5,0,.9,.4); }
  38% { transform: translate(34px, 34px); }
  38.1% { transform: translate(-34px, -34px); animation-timing-function: cubic-bezier(.2,1.5,.4,1); }
  100% { transform: translate(0, 0); }
}

.kerf-at-tile-label { font-size: 20px; font-weight: 600; letter-spacing: -.005em; line-height: 1.2; }
/* the note opens from nothing: a grid row from 0fr to 1fr, so the word above rises to make room */
.kerf-at-tile-note { display: grid; grid-template-rows: 0fr; opacity: 0; font-size: 13px; color: var(--at-dim); white-space: nowrap; transition: grid-template-rows 420ms var(--at-spring), opacity 220ms ease; }
.kerf-at-tile-note > span { overflow: hidden; min-height: 0; padding-top: 0; }
.kerf-at-tile-note b { font-weight: 600; color: var(--at-tone); }
.kerf-at-tile[data-done="true"] .kerf-at-tile-note { grid-template-rows: 1fr; opacity: 1; }
.kerf-at-tile[data-done="true"] .kerf-at-tile-note > span { padding-top: 3px; }

@media (prefers-reduced-motion: reduce) {
  .kerf-at-fly { animation-duration: 1ms !important; }
  .kerf-at-tile, .kerf-at-tile-note { transition-duration: 1ms; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-action-tiles', css: CSS }

export const actionTilesStyles = tv({ base: 'kerf-at-root' })
