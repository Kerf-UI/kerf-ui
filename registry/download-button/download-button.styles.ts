import { tv } from 'tailwind-variants'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-dl {
  --db-tone: var(--primary); --db-fg: var(--primary-foreground);
  --db-ok: #12a150; --db-err: var(--destructive); --db-mute: var(--muted-foreground);
  --db-h: 56px; --db-fs: 16px;
  position: relative; width: 300px; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 16px;
}
.kerf-dl[data-variant="secondary"] { --db-tone: var(--secondary); --db-fg: var(--secondary-foreground); }
.kerf-dl[data-size="sm"] { --db-h: 40px; --db-fs: 14px; padding-top: 14px; gap: 12px; }
.kerf-dl-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--db-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-dl-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-dl-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-dl-hint .kerf-dl-why { color: var(--db-err); }
.kerf-dl-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-dl[data-phase="loading"] .kerf-dl-dot { background: var(--primary); animation: kerf-dl-beat 700ms ease-in-out infinite alternate; }
.kerf-dl[data-phase="finishing"] .kerf-dl-dot, .kerf-dl[data-phase="success"] .kerf-dl-dot { background: var(--db-ok); }
.kerf-dl[data-phase="error"] .kerf-dl-dot { background: var(--db-err); }
@keyframes kerf-dl-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-dl-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The button. Its width is the exact width of its next state. */
.kerf-dl-btn {
  all: unset; box-sizing: border-box; position: relative; flex: none; height: var(--db-h); border-radius: 99px; overflow: hidden; isolation: isolate;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 var(--db-pad-r, 26px) 0 var(--db-pad-l, 20px);
  background: var(--db-tone); color: var(--db-fg); font-size: var(--db-fs); font-weight: 500; letter-spacing: -.01em; white-space: nowrap; cursor: pointer;
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--db-tone) 80%, transparent);
  transition: width 520ms cubic-bezier(.3,1.5,.4,1), background-color 260ms, color 260ms, padding 300ms, transform 220ms cubic-bezier(.3,1.7,.5,1), box-shadow 260ms;
}
.kerf-dl[data-size="sm"] { --db-pad-r: 20px; --db-pad-l: 15px; }
.kerf-dl[data-variant="secondary"] .kerf-dl-btn { box-shadow: inset 0 0 0 1px var(--border), 0 1px 2px rgba(0,0,0,.1); }
.kerf-dl-btn:active, .kerf-dl-btn[data-press] { transform: scale(.94); transition-duration: 520ms, 260ms, 260ms, 300ms, 90ms, 260ms; }
.kerf-dl-btn:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--db-tone); }
.kerf-dl[data-variant="secondary"] .kerf-dl-btn:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring); }
.kerf-dl-btn[data-phase="loading"] { cursor: progress; transition: width 420ms cubic-bezier(.3,1.5,.4,1), background-color 260ms, color 260ms, padding 300ms, transform 160ms; }
.kerf-dl-btn[data-phase="finishing"] { padding: 0; background: var(--db-ok); color: var(--background); cursor: default; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--db-ok); transition-duration: 460ms, 260ms, 260ms, 300ms, 220ms, 260ms; }
.kerf-dl-btn[data-phase="success"] { background: var(--db-ok); color: var(--background); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--db-ok); }
.kerf-dl-btn[data-phase="success"]:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--db-ok); }
.kerf-dl-btn[data-phase="error"] { background: var(--db-err); color: var(--background); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--db-err); }
.kerf-dl-btn[data-phase="error"]:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--db-err); }

/* the fill: sweeps left to right while loading, drains to the right on error */
.kerf-dl-fill { position: absolute; inset: 0; z-index: -1; pointer-events: none; background: color-mix(in srgb, var(--db-fg) 26%, transparent); transform: scaleX(var(--p, 0)); transform-origin: left; opacity: 0; transition: opacity 160ms; }
.kerf-dl-btn[data-phase="loading"] .kerf-dl-fill { opacity: 1; }
.kerf-dl-btn[data-phase="error"] .kerf-dl-fill { opacity: 1; transform-origin: right; transition: transform 420ms cubic-bezier(.5,0,.2,1), opacity 140ms 380ms; }

.kerf-dl-ico { width: 24px; height: 24px; flex: none; display: block; }
.kerf-dl-ico svg { display: block; overflow: visible; }
.kerf-dl-ico path { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 2; }
.kerf-dl-arrow, .kerf-dl-tray { stroke-dashoffset: 0; transition: stroke-dashoffset 240ms ease-in; }
.kerf-dl-check, .kerf-dl-retry { stroke-dashoffset: 1; }
.kerf-dl-btn[data-phase="finishing"] .kerf-dl-arrow, .kerf-dl-btn[data-phase="finishing"] .kerf-dl-tray,
.kerf-dl-btn[data-phase="success"] .kerf-dl-arrow, .kerf-dl-btn[data-phase="success"] .kerf-dl-tray,
.kerf-dl-btn[data-phase="error"] .kerf-dl-arrow, .kerf-dl-btn[data-phase="error"] .kerf-dl-tray { stroke-dashoffset: 1; }
.kerf-dl-bob { animation: none; }
.kerf-dl-btn[data-phase="loading"] .kerf-dl-bob { animation: kerf-dl-bob 760ms cubic-bezier(.5,0,.5,1) infinite; }
@keyframes kerf-dl-bob { 0% { transform: translateY(-3px); opacity: 0; } 35% { opacity: 1; } 100% { transform: translateY(4px); opacity: 0; } }
.kerf-dl-btn[data-phase="finishing"] .kerf-dl-check, .kerf-dl-btn[data-phase="success"] .kerf-dl-check { stroke-dashoffset: 0; transition: stroke-dashoffset 340ms cubic-bezier(.3,.7,.3,1) 180ms; }
.kerf-dl-btn[data-phase="error"] .kerf-dl-retry { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms cubic-bezier(.3,.7,.3,1) 220ms; }
.kerf-dl-btn[data-phase="error"] .kerf-dl-retry-h { transition-delay: 480ms; transition-duration: 160ms; }

.kerf-dl-text { display: inline-block; animation: kerf-dl-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-dl-btn[data-phase="loading"] .kerf-dl-text { animation: none; min-width: 4ch; text-align: left; }
.kerf-dl-btn[data-phase="finishing"] .kerf-dl-text { display: none; }
.kerf-dl-btn[data-phase="finishing"] { gap: 0; }
@keyframes kerf-dl-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

.kerf-dl-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-dl-btn-m { width: auto; transition: none; }
.kerf-dl-btn-m .kerf-dl-text { animation: none; }
.kerf-dl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-dl-btn, .kerf-dl-btn[data-phase] { transition: background-color 200ms, color 200ms; }
  .kerf-dl-text, .kerf-dl-hint > span, .kerf-dl-dot, .kerf-dl-bob { animation: none !important; }
  .kerf-dl-fill, .kerf-dl-btn[data-phase="error"] .kerf-dl-fill { transition: none; }
  .kerf-dl-ico path { transition: none !important; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-download-button', css: CSS }

export const downloadButtonStyles = tv({ base: 'kerf-dl' })
