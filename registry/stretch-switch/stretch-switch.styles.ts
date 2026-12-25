import { tv } from 'tailwind-variants'

/** The stylesheet the classes below belong to. Added to the document once, on first import. */
const CSS = `
.kerf-lqt {
  --k: 44px;
  --pad: 5px;
  /* The knob is light on both themes; set --lqt-knob to change it. */
  --lqt-knob: #fff;
  display: inline-flex;
  align-items: center;
  gap: 26px;
  color: var(--foreground);
  font-family: inherit;
}
.kerf-lqt[data-size="sm"] { --k: 24px; --pad: 3px; gap: 16px; }
.kerf-lqt[data-size="lg"] { --k: 60px; --pad: 6px; gap: 30px; }

.kerf-lqt-text { display: grid; gap: 3px; cursor: pointer; user-select: none; -webkit-user-select: none; }
.kerf-lqt-label { font-size: 19px; font-weight: 500; letter-spacing: -0.02em; line-height: 1.2; }
.kerf-lqt-hint { font-size: 14px; line-height: 1.3; color: var(--muted-foreground); }
.kerf-lqt[data-size="sm"] .kerf-lqt-label { font-size: 13px; }
.kerf-lqt[data-size="sm"] .kerf-lqt-hint { font-size: 12px; }
.kerf-lqt[data-size="lg"] .kerf-lqt-label { font-size: 23px; }
.kerf-lqt[data-size="lg"] .kerf-lqt-hint { font-size: 15px; }

.kerf-lqt-track {
  --travel: calc(var(--k) * 0.9);
  position: relative;
  flex: none;
  width: calc(var(--k) * 1.9 + var(--pad) * 2);
  height: calc(var(--k) + var(--pad) * 2);
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--muted) 85%, var(--foreground));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--foreground) 5%, transparent);
  cursor: pointer;
  isolation: isolate;
  transition: transform 260ms cubic-bezier(.3, 1.5, .5, 1);
  -webkit-tap-highlight-color: transparent;
}
/* The "on" colour, faded in by the knob's own position (--p, painted with the springs). */
.kerf-lqt-track::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--lqt-tone);
  opacity: var(--p);
}
.kerf-lqt-track:active { transform: scale(0.96); transition-duration: 100ms; }
.kerf-lqt-track:focus-visible { outline: 2px solid var(--lqt-tone); outline-offset: 3px; }

/* The knob: its edges and height come from the springs (--l, --r, --sy). */
.kerf-lqt-knob {
  position: absolute;
  top: 50%;
  left: calc(var(--pad) + var(--l) * var(--travel));
  width: calc(var(--k) + (var(--r) - var(--l)) * var(--travel));
  height: calc(var(--k) * var(--sy));
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: var(--lqt-knob);
  box-shadow:
    0 0 0 0.5px rgba(0, 0, 0, 0.04),
    0 1px 2px rgba(0, 0, 0, 0.12),
    0 3px 8px -1px rgba(0, 0, 0, 0.1);
}

/* Glyphs: one turns out as the other turns in. */
.kerf-lqt-g {
  grid-area: 1 / 1;
  display: block;
  width: calc(var(--k) * 0.56);
  height: calc(var(--k) * 0.56);
  transition: transform 420ms cubic-bezier(.3, 1.5, .5, 1), opacity 200ms ease;
}
.kerf-lqt-sun { color: #f5a524; }
.kerf-lqt-moon { color: color-mix(in srgb, var(--lqt-tone) 70%, #000); }
.kerf-lqt-off { color: #a3a2a0; }
.kerf-lqt-on { color: color-mix(in srgb, var(--lqt-tone) 70%, #000); }
.kerf-lqt[data-on="true"] .kerf-lqt-sun, .kerf-lqt[data-on="true"] .kerf-lqt-off { opacity: 0; transform: rotate(90deg) scale(0.4); }
.kerf-lqt[data-on="false"] .kerf-lqt-moon, .kerf-lqt[data-on="false"] .kerf-lqt-on { opacity: 0; transform: rotate(-70deg) scale(0.4); }

@media (prefers-reduced-motion: reduce) {
  .kerf-lqt-g { transition: opacity 160ms ease; transform: none !important; }
  .kerf-lqt-track:active { transform: none; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-stretch-switch', css: CSS }

export const stretchSwitchStyles = tv({ base: 'kerf-lqt' })
