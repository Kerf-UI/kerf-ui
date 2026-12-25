import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-ub {
  --ub-tone: var(--destructive); --ub-on: var(--background); --ub-err: var(--destructive); --ub-mute: var(--muted-foreground);
  position: relative; width: 300px; max-width: 100%; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 16px;
}
.kerf-ub[data-tone="neutral"] { --ub-tone: var(--foreground); }
.kerf-ub-stage { height: 56px; display: flex; align-items: center; justify-content: center; }
.kerf-ub-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--ub-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-ub-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-ub-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-ub-hint .kerf-ub-why { color: var(--ub-err); }
.kerf-ub-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-ub[data-phase="pending"] .kerf-ub-dot { background: var(--foreground); animation: kerf-ub-beat 700ms ease-in-out infinite alternate; }
.kerf-ub[data-error] .kerf-ub-dot { background: var(--ub-err); }
@keyframes kerf-ub-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-ub-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The pill. Its width is the exact width of its next state. */
.kerf-ub-pill {
  --ub-focus: var(--ub-tone);
  position: relative; flex: none; box-sizing: border-box; height: 56px; border-radius: 99px; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center; white-space: nowrap;
  background: var(--ub-tone); color: var(--ub-on); font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--ub-tone) 80%, transparent);
  transition: width 520ms ${SPRING}, height 420ms ${SPRING}, background-color 260ms, color 260ms, box-shadow 260ms, transform 220ms cubic-bezier(.3,1.7,.5,1);
}
.kerf-ub-pill:has(:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ub-focus); }
.kerf-ub-pill:has(.kerf-ub-act:active), .kerf-ub-pill[data-press] { transform: scale(.94); transition-duration: 520ms, 420ms, 260ms, 260ms, 260ms, 90ms; }
.kerf-ub-pill[data-phase="pending"], .kerf-ub-pill[data-phase="committing"] {
  --ub-focus: var(--foreground); background: var(--foreground); color: var(--background);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -16px color-mix(in srgb, var(--foreground) 60%, transparent);
}
.kerf-ub-pill[data-phase="pending"]:has(:focus-visible), .kerf-ub-pill[data-phase="committing"]:has(:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ub-focus); }
.kerf-ub-pill[data-phase="done"] {
  height: 44px; background: var(--muted); color: var(--muted-foreground); font-size: 14px;
  box-shadow: inset 0 0 0 1px var(--border);
}

.kerf-ub-pill .kerf-ub-act, .kerf-ub-pill .kerf-ub-pend, .kerf-ub-pill .kerf-ub-busy, .kerf-ub-pill .kerf-ub-fin { display: none; }
.kerf-ub-pill[data-phase="idle"] .kerf-ub-act { display: inline-flex; }
.kerf-ub-pill[data-phase="pending"] .kerf-ub-pend { display: inline-flex; }
.kerf-ub-pill[data-phase="committing"] .kerf-ub-busy { display: block; }
.kerf-ub-pill[data-phase="done"] .kerf-ub-fin { display: inline-flex; }

.kerf-ub-act { all: unset; box-sizing: border-box; height: 100%; padding: 0 30px 0 24px; align-items: center; justify-content: center; gap: 9px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.kerf-ub-pend { align-items: center; gap: 10px; height: 100%; padding: 0 8px 0 13px; }
.kerf-ub-fin { align-items: center; gap: 7px; padding: 0 20px 0 14px; }

.kerf-ub-ico { width: 22px; height: 22px; flex: none; display: block; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.kerf-ub-fin .kerf-ub-ico { width: 18px; height: 18px; }
.kerf-ub-ico path { stroke-dasharray: 1 1; stroke-dashoffset: 0; animation: kerf-ub-draw 560ms cubic-bezier(.3,.7,.3,1) 80ms both; }
.kerf-ub-ico path:nth-child(2) { animation-delay: 180ms; }
.kerf-ub-ico path:nth-child(3) { animation-delay: 260ms; }
.kerf-ub-ico path:nth-child(4) { animation-delay: 320ms; }
@keyframes kerf-ub-draw { from { stroke-dashoffset: 1; } }

.kerf-ub-text, .kerf-ub-msg { display: inline-block; animation: kerf-ub-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-ub-pend .kerf-ub-msg { animation-delay: 60ms; }
@keyframes kerf-ub-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

/* the countdown: a ring that runs down around the seconds left */
.kerf-ub-count { position: relative; width: 30px; height: 30px; flex: none; display: grid; place-items: center; animation: kerf-ub-pop 460ms ${SPRING} both; }
.kerf-ub-count svg { position: absolute; inset: 0; width: 30px; height: 30px; overflow: visible; transform: rotate(-90deg); fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; }
.kerf-ub-track { opacity: .2; }
.kerf-ub-ring { stroke-dasharray: 100 100; stroke-dashoffset: 0; transition: opacity 200ms; }
.kerf-ub-count b { position: relative; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1; }
.kerf-ub-pill[data-paused] .kerf-ub-ring { opacity: .45; }
.kerf-ub-pill[data-last] .kerf-ub-count { animation: kerf-ub-beat-big 520ms ease-in-out infinite alternate; }
@keyframes kerf-ub-pop { from { opacity: 0; transform: scale(.5); } }
@keyframes kerf-ub-beat-big { to { transform: scale(1.14); } }

.kerf-ub-undo {
  all: unset; box-sizing: border-box; height: 40px; padding: 0 17px; border-radius: 99px; display: inline-flex; align-items: center; cursor: pointer; font-weight: 600; -webkit-tap-highlight-color: transparent;
  background: color-mix(in srgb, currentColor 14%, transparent); transition: background-color 160ms, transform 220ms cubic-bezier(.3,1.7,.5,1);
}
.kerf-ub-undo:hover { background: color-mix(in srgb, currentColor 24%, transparent); }
.kerf-ub-undo:active { transform: scale(.92); }
.kerf-ub-undo:focus-visible { background: color-mix(in srgb, currentColor 28%, transparent); }

.kerf-ub-busy { width: 24px; height: 24px; }
.kerf-ub-busy svg { display: block; width: 24px; height: 24px; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; animation: kerf-ub-rot 760ms linear infinite; transform-origin: 50% 50%; }
@keyframes kerf-ub-rot { to { transform: rotate(1turn); } }

.kerf-ub-pill[data-phase="done"] .kerf-ub-ico { stroke-width: 2; }

.kerf-ub-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-ub-m { width: auto; transition: none; }
.kerf-ub-m * { animation: none !important; }
.kerf-ub-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-ub-pill, .kerf-ub-undo { transition: background-color 200ms, color 200ms; }
  .kerf-ub-text, .kerf-ub-msg, .kerf-ub-count, .kerf-ub-hint > span, .kerf-ub-dot, .kerf-ub-ico path { animation: none !important; }
  .kerf-ub-busy svg { animation-duration: 1.6s; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-undo-button', css: CSS }

export const undoButtonStyles = tv({ base: 'kerf-ub' })
