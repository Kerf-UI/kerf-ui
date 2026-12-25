import { tv } from 'tailwind-variants'

/** The stylesheet the classes below belong to. Added to the document once, on first import. */
const CSS = `
.kerf-lkb {
  /* Sized up a quarter so it carries a tile on its own. */
  zoom: 1.25;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 17px 0 14px;
  border: 0;
  border-radius: 999px;
  background: var(--card);
  color: var(--foreground);
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--foreground) 8%, transparent),
    0 1px 2px rgba(0, 0, 0, 0.05),
    0 8px 20px -12px rgba(0, 0, 0, 0.18);
  transition: transform 320ms cubic-bezier(.3, 1.5, .5, 1), background-color 300ms ease, box-shadow 300ms ease;
}
.kerf-lkb:hover { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--foreground) 14%, transparent), 0 1px 2px rgba(0, 0, 0, 0.05), 0 8px 20px -12px rgba(0, 0, 0, 0.18); }
.kerf-lkb:active { transform: scale(0.95); transition-duration: 100ms; }
.kerf-lkb:focus-visible { outline: 2px solid var(--lkb-tone); outline-offset: 3px; }
.kerf-lkb[data-liked="true"] {
  background: color-mix(in srgb, var(--lkb-tone) 7%, var(--card));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--lkb-tone) 22%, transparent),
    0 1px 2px rgba(0, 0, 0, 0.05),
    0 8px 20px -12px color-mix(in srgb, var(--lkb-tone) 45%, transparent);
}

.kerf-lkb-icon { position: relative; display: grid; place-items: center; width: 22px; height: 22px; }
.kerf-lkb-heart svg { width: 22px; height: 22px; }
.kerf-lkb-heart { display: grid; transform-origin: 50% 70%; }
.kerf-lkb-heart svg { display: block; overflow: visible; }
.kerf-lkb-line {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linejoin: round;
  transition: stroke 200ms ease;
}
.kerf-lkb-fill {
  fill: var(--lkb-tone);
  transform-origin: 12px 12.5px;
  transform: scale(0);
  transition: transform 160ms ease-in;
}
.kerf-lkb[data-liked="true"] .kerf-lkb-line { stroke: var(--lkb-tone); }
.kerf-lkb[data-liked="true"] .kerf-lkb-fill { transform: scale(1); transition: transform 420ms 70ms cubic-bezier(.3, 1.6, .5, 1); }

/* The burst: a ring and twelve scraps, centred on the heart. */
.kerf-lkb-burst { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.kerf-lkb-ring {
  position: absolute;
  left: -22px; top: -22px;
  width: 44px; height: 44px;
  border-radius: 50%;
  border: 1.5px solid var(--lkb-tone);
  opacity: 0;
  animation: kerf-lkb-ring 480ms 90ms cubic-bezier(.2, .7, .3, 1) both;
}
@keyframes kerf-lkb-ring {
  0%   { opacity: 0.9; transform: scale(0.25); border-width: 6px; }
  100% { opacity: 0; transform: scale(1.35); border-width: 0.5px; }
}
.kerf-lkb-scrap {
  position: absolute;
  left: 0; top: 0;
  margin: -5px 0 0 -5px;
  opacity: 0;
  animation: kerf-lkb-fly 860ms calc(90ms + var(--delay)) cubic-bezier(.15, .7, .3, 1) both;
}
@keyframes kerf-lkb-fly {
  0%   { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(0.2); }
  48%  { opacity: 1; transform: translate(var(--x), var(--y)) rotate(calc(var(--r) * 0.6)) scale(1); }
  100% { opacity: 0; transform: translate(calc(var(--x) * 1.12), calc(var(--y) + 16px)) rotate(var(--r)) scale(0.7); }
}

/* The count. */
.kerf-lkb-count {
  display: inline-flex;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
  transition: color 240ms ease;
}
.kerf-lkb[data-liked="true"] .kerf-lkb-count { color: color-mix(in srgb, var(--lkb-tone) 82%, var(--foreground)); }
.kerf-lkb-roller { display: inline-flex; }
.kerf-lkb-colwrap {
  display: inline-grid;
  grid-template-columns: 1fr;
  transition: grid-template-columns 320ms cubic-bezier(.3, 1.2, .5, 1), opacity 200ms ease;
}
.kerf-lkb-colwrap[data-shown="false"] { grid-template-columns: 0fr; opacity: 0; }
.kerf-lkb-colin { display: flex; min-width: 0; overflow: hidden; }
.kerf-lkb-col {
  position: relative;
  display: block;
  overflow: hidden;
  line-height: 1.5;
  -webkit-mask-image: linear-gradient(transparent, #000 20%, #000 80%, transparent);
  mask-image: linear-gradient(transparent, #000 20%, #000 80%, transparent);
}
.kerf-lkb-ph { visibility: hidden; }
.kerf-lkb-digit {
  position: absolute;
  left: 0; top: 0;
  width: 100%;
  text-align: center;
  transform: translateY(calc(var(--o) * 100%));
}
.kerf-lkb-sep { line-height: 1.5; }

@media (prefers-reduced-motion: reduce) {
  .kerf-lkb-burst { display: none; }
  .kerf-lkb-fill, .kerf-lkb[data-liked="true"] .kerf-lkb-fill { transform: scale(1); opacity: 0; transition: opacity 200ms ease; }
  .kerf-lkb[data-liked="true"] .kerf-lkb-fill { opacity: 1; }
  .kerf-lkb, .kerf-lkb-colwrap { transition-duration: 1ms; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-like-burst', css: CSS }

export const likeBurstStyles = tv({ base: 'kerf-lkb' })
