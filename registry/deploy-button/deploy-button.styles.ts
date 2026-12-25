import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-db {
  --db-ok: #12a150; --db-err: var(--destructive); --db-mute: var(--muted-foreground);
  position: relative; width: 340px; max-width: 100%; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 16px;
}
.kerf-db-stage { height: 56px; display: flex; align-items: center; justify-content: center; }
.kerf-db-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--db-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-db-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-db-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-db-hint .kerf-db-why { color: var(--db-err); }
.kerf-db-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-db[data-phase="run"] .kerf-db-dot { background: var(--primary); animation: kerf-db-beat 700ms ease-in-out infinite alternate; }
.kerf-db[data-phase="merge"] .kerf-db-dot, .kerf-db[data-phase="ok"] .kerf-db-dot, .kerf-db[data-phase="open"] .kerf-db-dot { background: var(--db-ok); }
.kerf-db[data-phase="fail"] .kerf-db-dot { background: var(--db-err); }
@keyframes kerf-db-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-db-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The pill. Its width is the exact width of its next state. */
.kerf-db-pill {
  --db-focus: var(--primary);
  position: relative; flex: none; box-sizing: border-box; height: 56px; border-radius: 99px; overflow: hidden; outline: none;
  display: inline-flex; align-items: center; justify-content: flex-start; white-space: nowrap;
  background: var(--primary); color: var(--primary-foreground); font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--primary) 80%, transparent);
  transition: width 520ms ${SPRING}, background-color 280ms, color 280ms, box-shadow 280ms, transform 220ms cubic-bezier(.3,1.7,.5,1);
}
.kerf-db-pill:focus-visible, .kerf-db-pill:has(:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--db-focus); }
.kerf-db-pill:has(.kerf-db-act:active), .kerf-db-pill:has(.kerf-db-retry:active), .kerf-db-pill[data-press] { transform: scale(.94); transition-duration: 520ms, 280ms, 280ms, 280ms, 90ms; }
.kerf-db-pill[data-phase="merge"], .kerf-db-pill[data-phase="ok"], .kerf-db-pill[data-phase="open"] {
  --db-focus: var(--db-ok); background: var(--db-ok); color: var(--background);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--db-ok);
}
.kerf-db-pill[data-phase="fail"] {
  --db-focus: var(--db-err); background: var(--db-err); color: var(--background);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--db-err);
}
.kerf-db-pill[data-phase="merge"]:focus-visible, .kerf-db-pill[data-phase="ok"]:has(:focus-visible), .kerf-db-pill[data-phase="open"]:has(:focus-visible), .kerf-db-pill[data-phase="fail"]:has(:focus-visible), .kerf-db-pill[data-phase="fail"]:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--db-focus); }

.kerf-db-pill .kerf-db-act, .kerf-db-pill .kerf-db-run, .kerf-db-pill .kerf-db-retry, .kerf-db-pill .kerf-db-ok, .kerf-db-pill .kerf-db-link { display: none; }
.kerf-db-pill[data-phase="idle"] .kerf-db-act { display: inline-flex; }
.kerf-db-pill[data-phase="run"] .kerf-db-run, .kerf-db-pill[data-phase="merge"] .kerf-db-run, .kerf-db-pill[data-phase="fail"] .kerf-db-run { display: inline-flex; }
.kerf-db-pill[data-phase="fail"] .kerf-db-retry { display: inline-flex; }
.kerf-db-pill[data-phase="ok"] .kerf-db-ok, .kerf-db-pill[data-phase="open"] .kerf-db-ok { display: inline-flex; }
.kerf-db-pill[data-phase="open"] .kerf-db-link { display: inline-flex; }

.kerf-db-act, .kerf-db-retry, .kerf-db-link { all: unset; box-sizing: border-box; height: 56px; align-items: center; justify-content: center; gap: 9px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.kerf-db-pill .kerf-db-act { padding: 0 32px 0 26px; }
.kerf-db-pill .kerf-db-retry { padding: 0 24px 0 10px; }
.kerf-db-pill .kerf-db-link { position: relative; padding: 0 26px 0 20px; }
.kerf-db-link::before { content: ""; position: absolute; left: 0; top: 16px; bottom: 16px; width: 1px; background: currentColor; opacity: .3; }
.kerf-db-link:focus-visible { text-decoration: underline; text-underline-offset: 4px; }
.kerf-db-run { align-items: center; gap: 14px; height: 100%; padding: 0 26px 0 24px; }
.kerf-db-ok { align-items: center; gap: 8px; padding: 0 20px 0 20px; }
.kerf-db-pill[data-phase="ok"] .kerf-db-ok { padding: 0 28px 0 24px; }

.kerf-db-ico { width: 22px; height: 22px; flex: none; display: block; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.kerf-db-link .kerf-db-ico { width: 17px; height: 17px; stroke-width: 2; }
.kerf-db-ico path, .kerf-db-ico circle { stroke-dasharray: 1 1; stroke-dashoffset: 0; animation: kerf-db-draw 560ms cubic-bezier(.3,.7,.3,1) 80ms both; }
.kerf-db-ico :nth-child(2) { animation-delay: 190ms; }
.kerf-db-ico :nth-child(3) { animation-delay: 270ms; }
.kerf-db-ico :nth-child(4) { animation-delay: 340ms; }
.kerf-db-ico :nth-child(5) { animation-delay: 400ms; }
@keyframes kerf-db-draw { from { stroke-dashoffset: 1; } }
.kerf-db-act:hover .kerf-db-ico { animation: none; transform: translateY(-2px) rotate(-6deg); transition: transform 300ms ${SPRING}; }
.kerf-db-act .kerf-db-ico { transition: transform 300ms ${SPRING}; }
.kerf-db-retry .kerf-db-ico { width: 24px; height: 24px; }

.kerf-db-text { display: inline-block; animation: kerf-db-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
@keyframes kerf-db-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

/* the segments: one per step. The one in progress carries a travelling light; a finished one is solid */
.kerf-db-segs { display: flex; gap: 4px; border-radius: 99px; overflow: hidden; flex: none; transition: gap 260ms cubic-bezier(.5,0,.2,1); }
.kerf-db-seg { position: relative; width: 28px; height: 9px; border-radius: 99px; overflow: hidden; background: color-mix(in srgb, currentColor 24%, transparent); flex: none; transition: border-radius 260ms, background-color 240ms; }
.kerf-db-seg::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform 460ms ${SPRING}, opacity 240ms; }
.kerf-db-seg[data-s="done"]::before { transform: scaleX(1); }
.kerf-db-seg[data-s="active"]::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 55%; border-radius: inherit; background: linear-gradient(90deg, transparent, color-mix(in srgb, currentColor 90%, transparent), transparent); animation: kerf-db-travel 900ms ease-in-out infinite; }
.kerf-db-seg[data-s="bad"] { animation: kerf-db-bad 520ms 120ms both; }
.kerf-db-seg[data-s="bad"]::before { transform: scaleX(1); background: repeating-linear-gradient(-45deg, currentColor 0 2px, transparent 2px 5px); }
@keyframes kerf-db-travel { from { transform: translateX(-100%); } to { transform: translateX(190%); } }
@keyframes kerf-db-bad { 0%, 100% { transform: none; } 25% { transform: translateX(-2px); } 50% { transform: translateX(2px); } 75% { transform: translateX(-1px); } }
.kerf-db-pill[data-phase="merge"] .kerf-db-segs { gap: 0; }
.kerf-db-pill[data-phase="merge"] .kerf-db-seg { border-radius: 0; }
.kerf-db-pill[data-phase="merge"] .kerf-db-stepbox { opacity: 0; transform: scale(.9); }
.kerf-db-pill[data-phase="fail"] .kerf-db-stepbox { display: none; }
.kerf-db-pill[data-phase="fail"] .kerf-db-run { padding-right: 6px; padding-left: 22px; }
.kerf-db-stepbox { display: inline-block; min-width: 0; transition: opacity 200ms, transform 260ms; }

.kerf-db-ok .kerf-db-ico { width: 20px; height: 20px; stroke-width: 2.1; }
.kerf-db-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-db-m { width: auto; transition: none; }
.kerf-db-m * { animation: none !important; transition: none !important; }
.kerf-db-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-db-pill { transition: background-color 200ms, color 200ms; }
  .kerf-db-seg::before, .kerf-db-segs, .kerf-db-seg { transition: none; }
  .kerf-db-text, .kerf-db-hint > span, .kerf-db-dot, .kerf-db-ico path, .kerf-db-ico circle, .kerf-db-seg[data-s="bad"] { animation: none !important; }
  .kerf-db-seg[data-s="active"]::after { animation-duration: 2.4s; }
  .kerf-db-act:hover .kerf-db-ico { transform: none; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-deploy-button', css: CSS }

export const deployButtonStyles = tv({ base: 'kerf-db' })
