import { tv } from 'tailwind-variants'

/** The stylesheet the markup relies on. Added to the document once, on first import. */
const CSS = `
.kerf-ab {
  --ab-ok: #12a150; --ab-err: var(--destructive); --ab-mute: var(--muted-foreground);
  position: relative; width: 300px; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 16px;
}
.kerf-ab-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--ab-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-ab-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-ab-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-ab-hint .kerf-ab-why { color: var(--ab-err); }
.kerf-ab-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-ab[data-phase="loading"] .kerf-ab-dot { background: var(--ab-tone); animation: kerf-ab-beat 700ms ease-in-out infinite alternate; }
.kerf-ab[data-phase="success"] .kerf-ab-dot { background: var(--ab-ok); }
.kerf-ab[data-phase="error"] .kerf-ab-dot { background: var(--ab-err); }
@keyframes kerf-ab-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-ab-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The button. Its width is the exact width of its next label. */
.kerf-ab-btn {
  all: unset; box-sizing: border-box; position: relative; flex: none; height: 56px; border-radius: 99px; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 30px;
  background: var(--ab-tone); color: var(--primary-foreground); font-size: 16px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap; cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--ab-tone) 80%, transparent);
  transition: width 520ms cubic-bezier(.3,1.5,.4,1), background-color 260ms, padding 300ms, transform 220ms cubic-bezier(.3,1.7,.5,1), box-shadow 260ms;
}
.kerf-ab-btn:active, .kerf-ab-btn[data-press] { transform: scale(.94); transition-duration: 520ms, 260ms, 300ms, 90ms, 260ms; }
.kerf-ab-btn:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ab-tone); }
.kerf-ab-btn[data-phase="loading"] { padding: 0; cursor: progress; transition: width 320ms cubic-bezier(.5,0,.2,1), background-color 260ms, padding 300ms, transform 160ms; }
.kerf-ab-btn[data-phase="success"] { background: var(--ab-ok); color: var(--background); padding: 0 26px 0 20px; cursor: default; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--ab-ok); }
.kerf-ab-btn[data-phase="error"] { background: var(--ab-err); color: var(--background); padding: 0 26px 0 20px; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--ab-err); }
.kerf-ab-btn[data-phase="error"]:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ab-err); }

.kerf-ab-ico { width: 24px; height: 24px; flex: none; display: none; }
.kerf-ab-btn[data-phase="loading"] .kerf-ab-ico, .kerf-ab-btn[data-phase="success"] .kerf-ab-ico, .kerf-ab-btn[data-phase="error"] .kerf-ab-ico { display: block; }
.kerf-ab-ico svg { display: block; overflow: visible; }
.kerf-ab-ico path, .kerf-ab-ring { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }

/* the ring: a spinning arc while loading; it closes into a full circle and fades as the check draws */
.kerf-ab-spin { transform-origin: 10px 10px; }
.kerf-ab-btn[data-phase="loading"] .kerf-ab-spin { animation: kerf-ab-rot 760ms linear infinite; }
@keyframes kerf-ab-rot { to { transform: rotate(1turn); } }
.kerf-ab-ring { stroke-dasharray: 28 100; stroke-dashoffset: 0; opacity: 1; transform: rotate(-90deg); transform-origin: 10px 10px; transition: stroke-dasharray 300ms ease-out, opacity 260ms 160ms; }
.kerf-ab-btn[data-phase="success"] .kerf-ab-ring, .kerf-ab-btn[data-phase="error"] .kerf-ab-ring { stroke-dasharray: 100 100; opacity: 0; }
/* Hidden until drawn: an undrawn stroke still paints its round cap as a dot. */
.kerf-ab-check, .kerf-ab-retry { stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: 0; }
.kerf-ab-btn[data-phase="success"] .kerf-ab-check { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 320ms cubic-bezier(.3,.7,.3,1) 140ms, opacity 0s 140ms; }
.kerf-ab-btn[data-phase="error"] .kerf-ab-retry { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 360ms cubic-bezier(.3,.7,.3,1) 220ms, opacity 0s 220ms; }
.kerf-ab-btn[data-phase="error"] .kerf-ab-retry-h { transition: stroke-dashoffset 160ms cubic-bezier(.3,.7,.3,1) 480ms, opacity 0s 480ms; }

.kerf-ab-text { display: inline-block; animation: kerf-ab-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-ab-btn[data-phase="loading"] .kerf-ab-text { display: none; }
@keyframes kerf-ab-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

.kerf-ab-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-ab-btn-m { width: auto; transition: none; }
.kerf-ab-btn-m .kerf-ab-ico { display: block; }
.kerf-ab-btn-m .kerf-ab-text { animation: none; }
.kerf-ab-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-ab-btn, .kerf-ab-btn[data-phase="loading"] { transition: background-color 200ms; }
  .kerf-ab-text, .kerf-ab-hint > span, .kerf-ab-dot { animation: none !important; }
  .kerf-ab-btn[data-phase="loading"] .kerf-ab-spin { animation-duration: 1.6s; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-async-button', css: CSS }

export const asyncButtonStyles = tv({ base: 'kerf-ab' })
