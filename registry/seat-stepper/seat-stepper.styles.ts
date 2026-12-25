import { tv } from 'tailwind-variants'

/** The stylesheet the classes below belong to. Added to the document once, on first import. */
const CSS = `
.kerf-rlc {
  position: relative;
  display: inline-grid;
  justify-items: center;
  gap: 12px;
  color: var(--foreground);
  font-family: inherit;
}
.kerf-rlc-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted-foreground);
}
.kerf-rlc-stepper {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 56px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--card);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--foreground) 7%, transparent),
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 8px 20px -10px rgba(0, 0, 0, 0.12);
}
.kerf-rlc-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--secondary);
  color: var(--foreground);
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 160ms ease, color 160ms ease, transform 280ms cubic-bezier(.3, 1.6, .5, 1), opacity 200ms ease;
}
.kerf-rlc-btn:hover { background: color-mix(in srgb, var(--secondary) 94%, var(--foreground)); }
.kerf-rlc-btn:active { background: color-mix(in srgb, var(--secondary) 88%, var(--foreground)); transform: scale(0.9); transition-duration: 80ms; }
.kerf-rlc-btn:focus-visible { outline: 2px solid var(--rlc-tone); outline-offset: 2px; }
/* + is the main action: filled. */
.kerf-rlc-add {
  background: var(--rlc-tone);
  color: var(--primary-foreground);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12);
}
.kerf-rlc-add:hover { background: color-mix(in srgb, var(--rlc-tone) 88%, #000); }
.kerf-rlc-add:active { background: color-mix(in srgb, var(--rlc-tone) 80%, #000); color: var(--primary-foreground); }
.kerf-rlc-btn[aria-disabled="true"] { opacity: 0.38; }
.kerf-rlc-add[aria-disabled="true"] { opacity: 1; background: var(--secondary); color: color-mix(in srgb, var(--foreground) 30%, transparent); box-shadow: none; }
.kerf-rlc-btn[aria-disabled="true"]:active { background: var(--secondary); transform: scale(0.96); }
.kerf-rlc-btn:not(.kerf-rlc-add)[aria-disabled="true"]:active { color: var(--foreground); }

.kerf-rlc-num {
  display: inline-flex;
  justify-content: center;
  min-width: 56px;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.kerf-rlc-price {
  font-size: 14px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground);
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 0;
}
.kerf-rlc-x { margin: 0 0.4em; opacity: 0.7; }
.kerf-rlc-total { display: inline-flex; font-weight: 600; color: var(--foreground); }

.kerf-rlc-roll { display: contents; }
.kerf-rlc-roller { display: inline-flex; }
.kerf-rlc-colwrap {
  display: inline-grid;
  grid-template-columns: 1fr;
  transition: grid-template-columns 360ms cubic-bezier(.3, 1.25, .5, 1), opacity 220ms ease;
}
.kerf-rlc-colwrap[data-shown="false"] { grid-template-columns: 0fr; opacity: 0; }
.kerf-rlc-col {
  position: relative;
  display: block;
  min-width: 0;
  overflow: hidden;
  line-height: 1.5;
  -webkit-mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent);
  mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent);
}
.kerf-rlc-ph { visibility: hidden; }
.kerf-rlc-digit {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  text-align: center;
  transform: translateY(calc(var(--o) * 100%));
}

.kerf-rlc-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .kerf-rlc-btn, .kerf-rlc-colwrap { transition-duration: 1ms; }
  .kerf-rlc-btn:active { transform: none; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-seat-stepper', css: CSS }

export const seatStepperStyles = tv({ base: 'kerf-rlc' })
