import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'
const POP = 'cubic-bezier(.3,1.7,.5,1)'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-atc {
  --atc-h: 56px; --atc-tone: var(--primary); --atc-mute: var(--muted-foreground);
  position: relative; display: inline-grid; justify-items: center; gap: 14px; font-family: inherit; color: var(--foreground);
}
.kerf-atc[data-size="sm"] { --atc-h: 40px; gap: 10px; }
/* Zero-width and centred: a longer line spills evenly on both sides instead of widening the component. */
.kerf-atc-hint { margin: 0; width: 0; justify-self: center; display: flex; justify-content: center; height: 18px; font-size: 13px; line-height: 18px; color: var(--atc-mute); font-variant-numeric: tabular-nums; text-align: center; white-space: nowrap; }
.kerf-atc-hint > span { display: inline-block; animation: kerf-atc-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-atc[data-max] .kerf-atc-hint { color: var(--foreground); }
@keyframes kerf-atc-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The pill. Its width is the exact width of what it holds. */
.kerf-atc-pill {
  position: relative; flex: none; height: var(--atc-h); border-radius: 99px; overflow: hidden; box-sizing: border-box;
  background: var(--atc-tone); color: var(--primary-foreground);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--atc-tone) 80%, transparent);
  transition: width 520ms ${SPRING}, transform 220ms ${POP}, box-shadow 260ms;
}
.kerf-atc-pill:has(.kerf-atc-add:active) { transform: scale(.94); transition-duration: 520ms, 90ms, 260ms; }
.kerf-atc-pill:has(.kerf-atc-add:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--atc-tone); }

/* face one: the label */
.kerf-atc-add {
  all: unset; box-sizing: border-box; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 0 28px; font-size: 16px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: opacity 200ms ease, transform 460ms ${SPRING}, filter 260ms;
}
.kerf-atc[data-size="sm"] .kerf-atc-add { padding: 0 20px; font-size: 14px; gap: 8px; }
.kerf-atc-cart { width: 22px; height: 22px; flex: none; overflow: visible; }
.kerf-atc[data-size="sm"] .kerf-atc-cart { width: 18px; height: 18px; }
.kerf-atc-cart path, .kerf-atc-cart circle { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.kerf-atc-add:hover .kerf-atc-cart { animation: kerf-atc-wiggle 520ms ${POP}; }
@keyframes kerf-atc-wiggle { 30% { transform: translateX(-2px) rotate(-8deg); } 65% { transform: translateX(2px) rotate(5deg); } }
.kerf-atc[data-state="stepper"] .kerf-atc-add { opacity: 0; transform: scale(.82); filter: blur(2px); pointer-events: none; }

/* face two: the stepper */
.kerf-atc-step { position: absolute; inset: 0; opacity: 0; transform: scale(.82); filter: blur(2px); pointer-events: none; transition: opacity 200ms ease, transform 460ms ${SPRING}, filter 260ms; }
.kerf-atc[data-state="stepper"] .kerf-atc-step { opacity: 1; transform: none; filter: none; pointer-events: auto; transition-delay: 90ms; }
.kerf-atc-btn {
  all: unset; box-sizing: border-box; position: absolute; top: 0; bottom: 0; width: var(--atc-h); display: grid; place-items: center; border-radius: 99px;
  cursor: pointer; -webkit-tap-highlight-color: transparent; transition: transform 200ms ${POP}, opacity 200ms;
}
.kerf-atc-minus { left: 0; } .kerf-atc-plus { right: 0; }
.kerf-atc-btn:active { transform: scale(.8); transition-duration: 80ms; }
.kerf-atc-btn:focus-visible { outline: 2px solid var(--primary-foreground); outline-offset: -5px; }
.kerf-atc-btn[aria-disabled="true"] { opacity: .38; cursor: not-allowed; }
.kerf-atc-btn[aria-disabled="true"]:active { transform: none; }
.kerf-atc-btn svg { grid-area: 1 / 1; width: 20px; height: 20px; overflow: visible; transition: opacity 180ms, transform 380ms ${SPRING}; }
.kerf-atc-btn path { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.kerf-atc-trash { opacity: 0; transform: scale(.4) rotate(-40deg); }
.kerf-atc[data-one] .kerf-atc-dash { opacity: 0; transform: scale(.4) rotate(60deg); }
.kerf-atc[data-one] .kerf-atc-trash { opacity: 1; transform: none; }
.kerf-atc-lid { transform-origin: 4px 6px; transition: transform 420ms ${POP} 60ms; }
.kerf-atc-minus:hover .kerf-atc-lid { transform: rotate(-16deg) translateY(-1px); }

.kerf-atc-count {
  position: absolute; top: 0; bottom: 0; left: var(--atc-h); right: var(--atc-h); overflow: hidden; display: grid; place-items: center; pointer-events: none;
  -webkit-mask-image: linear-gradient(transparent, #000 24%, #000 76%, transparent); mask-image: linear-gradient(transparent, #000 24%, #000 76%, transparent);
}
.kerf-atc-num { grid-area: 1 / 1; font-size: 17px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -.01em; will-change: transform; }
.kerf-atc[data-size="sm"] .kerf-atc-num { font-size: 15px; }

/* what the flying dot is */
.kerf-atc-fly {
  position: fixed; left: 0; top: 0; z-index: 60; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 99px; pointer-events: none; will-change: transform;
  background: var(--atc-tone, var(--primary));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--atc-tone, var(--primary)) 28%, transparent), 0 8px 16px -4px color-mix(in srgb, var(--atc-tone, var(--primary)) 70%, transparent);
}
.kerf-atc-fly[data-image] { width: 30px; height: 30px; margin: -15px 0 0 -15px; border-radius: 9px; background-size: cover; background-position: center; box-shadow: 0 8px 18px -6px rgba(0,0,0,.4); }

.kerf-atc-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-atc-measure .kerf-atc-add { position: static; display: inline-flex; width: auto; transition: none; }
.kerf-atc-measure .kerf-atc-num { display: inline-block; }
.kerf-atc-sr, .kerf-atc-sr-count { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.kerf-atc[data-init] * { transition: none !important; animation: none !important; }

@media (prefers-reduced-motion: reduce) {
  .kerf-atc-pill, .kerf-atc-add, .kerf-atc-step, .kerf-atc-btn, .kerf-atc-btn svg, .kerf-atc-lid { transition: opacity 160ms !important; filter: none !important; }
  .kerf-atc-pill:has(.kerf-atc-add:active), .kerf-atc-btn:active { transform: none; }
  .kerf-atc-hint > span, .kerf-atc-add:hover .kerf-atc-cart { animation: none; }
  .kerf-atc[data-state="stepper"] .kerf-atc-add, .kerf-atc-step { transform: none; }
}
`

export const stylesheet = { id: 'kerf-add-to-cart-button', css: CSS }

export const addToCartButtonStyles = tv({ base: 'kerf-atc' })
