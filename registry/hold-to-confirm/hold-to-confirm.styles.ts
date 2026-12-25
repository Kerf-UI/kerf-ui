import { tv } from 'tailwind-variants'

/** The stylesheet the markup relies on. Added to the document once, on first import. */
const CSS = `
.kerf-htc {
  --htc-p: 0;
  position: relative;
  display: inline-grid;
  place-items: center;
  height: 48px;
  min-width: 208px;
  padding: 0 24px;
  border: 0;
  border-radius: 999px;
  background: var(--card);
  color: var(--htc-tone);
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.005em;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
  overflow: hidden;
  isolation: isolate;
  transition: transform 260ms cubic-bezier(.3, 1.4, .5, 1), box-shadow 260ms ease;
  box-shadow:
    inset 0 0 0 1px var(--border),
    0 1px 2px rgba(0, 0, 0, 0.05),
    0 8px 20px -12px rgba(0, 0, 0, 0.18);
}
.kerf-htc:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.kerf-htc[data-state="holding"] { transform: scale(0.97); }
.kerf-htc[data-state="done"] { transform: scale(1); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06), 0 10px 22px -12px color-mix(in srgb, var(--htc-tone) 70%, transparent); }

/* The base label sits in the button's content box. The fill covers the
   whole button (padding included) and is cut off from the right with a
   straight edge; the button's own rounded corners do the rounding. */
.kerf-htc-base { grid-area: 1 / 1; display: grid; place-items: center; }
.kerf-htc-fill {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  background: var(--htc-tone);
  color: var(--background);
  clip-path: inset(0 calc((1 - var(--htc-p)) * 100%) 0 0);
}

/* Three labels stacked in one cell; only one is shown. The one leaving goes
   quickly, the one arriving springs in a beat later, and both travel far
   enough to leave the button entirely, so two never sit on top of each other. */
.kerf-htc-label { display: grid; }
.kerf-htc-row {
  grid-area: 1 / 1;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(30px);
  transition: transform 200ms cubic-bezier(.4, 0, 1, 1), opacity 120ms ease;
}
.kerf-htc[data-state="idle"] .kerf-htc-row[data-row="idle"],
.kerf-htc[data-state="holding"] .kerf-htc-row[data-row="holding"],
.kerf-htc[data-state="done"] .kerf-htc-row[data-row="done"] {
  opacity: 1;
  transform: none;
  transition: transform 420ms cubic-bezier(.3, 1.3, .5, 1) 60ms, opacity 200ms ease 60ms;
}
.kerf-htc:not([data-state="idle"]) .kerf-htc-row[data-row="idle"] { transform: translateY(-30px); }
/* Icons: set explicitly, so a site's global svg rule can't move them. */
.kerf-htc-row svg { display: block; flex: none; }

.kerf-htc-check path { stroke-dasharray: 24; stroke-dashoffset: 24; }
.kerf-htc[data-state="done"] .kerf-htc-check path { animation: kerf-htc-draw 380ms 140ms cubic-bezier(.6, 0, .2, 1) forwards; }
@keyframes kerf-htc-draw { to { stroke-dashoffset: 0; } }

@media (prefers-reduced-motion: reduce) {
  .kerf-htc, .kerf-htc-row, .kerf-htc[data-state] .kerf-htc-row[data-row] { transition: opacity 120ms ease; }
  .kerf-htc-row, .kerf-htc:not([data-state="idle"]) .kerf-htc-row[data-row="idle"] { transform: none; }
  .kerf-htc[data-state="holding"] { transform: none; }
  .kerf-htc[data-state="done"] .kerf-htc-check path { animation: none; stroke-dashoffset: 0; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-hold-to-confirm', css: CSS }

export const holdToConfirmStyles = tv({ base: 'kerf-htc' })
