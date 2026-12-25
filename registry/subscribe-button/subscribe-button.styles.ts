import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-sub {
  --sb-ok: var(--kerf-success, #12a150); --sb-err: var(--destructive); --sb-mute: var(--muted-foreground);
  position: relative; width: 360px; max-width: 100%; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 16px;
}
.kerf-sub-form { margin: 0; display: grid; justify-items: center; width: 100%; }
.kerf-sub-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--sb-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-sub-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-sub-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-sub-hint .kerf-sub-why { color: var(--sb-err); }
.kerf-sub-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-sub[data-phase="loading"] .kerf-sub-dot { background: var(--sb-tone); animation: kerf-sub-beat 700ms ease-in-out infinite alternate; }
.kerf-sub[data-phase="success"] .kerf-sub-dot { background: var(--sb-ok); }
.kerf-sub[data-phase="error"] .kerf-sub-dot, .kerf-sub[data-invalid] .kerf-sub-dot { background: var(--sb-err); }
@keyframes kerf-sub-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-sub-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }

/* The pill: a button, then a field, then a green confirmation. Its width is set from the script. */
.kerf-sub-pill {
  position: relative; flex: none; height: 56px; box-sizing: border-box; border-radius: 99px; overflow: hidden;
  background: var(--sb-tone); color: var(--primary-foreground); font-size: 16px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--sb-tone) 80%, transparent);
  transition: width 560ms ${SPRING}, background-color 280ms, box-shadow 280ms, transform 220ms cubic-bezier(.3,1.7,.5,1);
}
.kerf-sub-pill[data-phase="open"], .kerf-sub-pill[data-phase="loading"], .kerf-sub-pill[data-phase="error"] {
  background: var(--card); color: var(--foreground);
  box-shadow: inset 0 0 0 1px var(--border), 0 1px 2px rgba(0,0,0,.1), 0 14px 26px -18px rgba(0,0,0,.3);
}
.kerf-sub-pill[data-phase="open"]:not([data-invalid]):has(.kerf-sub-input:focus), .kerf-sub-pill[data-phase="loading"] { box-shadow: inset 0 0 0 1px var(--sb-tone), 0 0 0 3px color-mix(in srgb, var(--sb-tone) 22%, transparent), 0 14px 26px -18px color-mix(in srgb, var(--sb-tone) 60%, transparent); }
.kerf-sub-pill[data-phase="error"], .kerf-sub-pill[data-invalid] { box-shadow: inset 0 0 0 1px var(--sb-err), 0 0 0 3px color-mix(in srgb, var(--sb-err) 20%, transparent), 0 14px 26px -18px color-mix(in srgb, var(--sb-err) 60%, transparent); }
.kerf-sub-pill[data-phase="success"] { background: var(--sb-ok); color: var(--background); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--sb-ok); }
.kerf-sub-pill[data-phase="idle"]:has(.kerf-sub-open:active), .kerf-sub-pill[data-press] { transform: scale(.94); transition-duration: 560ms, 280ms, 280ms, 90ms; }
.kerf-sub-pill[data-phase="idle"]:has(.kerf-sub-open:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--sb-tone); }

/* idle: the whole pill is the button; its label becomes the placeholder */
.kerf-sub-open { all: unset; position: absolute; inset: 0; box-sizing: border-box; cursor: pointer; border-radius: 99px; }
.kerf-sub-label {
  position: absolute; left: 30px; top: 0; bottom: 0; display: inline-flex; align-items: center; white-space: nowrap;
  transition: left 560ms ${SPRING}, color 300ms, opacity 160ms 300ms;
}
.kerf-sub-pill:not([data-phase="idle"]) .kerf-sub-label { left: 24px; color: var(--muted-foreground); opacity: 0; pointer-events: none; }
.kerf-sub-pill:not([data-phase="idle"]) .kerf-sub-open { pointer-events: none; }

.kerf-sub-input {
  all: unset; position: absolute; inset: 0; box-sizing: border-box; padding: 0 62px 0 24px; font: inherit; font-weight: 500; letter-spacing: inherit; color: var(--foreground);
  opacity: 0; transition: opacity 200ms; cursor: text; text-overflow: ellipsis;
}
.kerf-sub-input::placeholder { color: var(--muted-foreground); opacity: 1; }
.kerf-sub-pill[data-phase="open"] .kerf-sub-input, .kerf-sub-pill[data-phase="loading"] .kerf-sub-input, .kerf-sub-pill[data-phase="error"] .kerf-sub-input { opacity: 1; transition-delay: 260ms; }
.kerf-sub-pill[data-phase="loading"] .kerf-sub-input { cursor: progress; color: var(--muted-foreground); }

/* the round arrow button inside the right end */
.kerf-sub-go {
  all: unset; position: absolute; top: 6px; right: 6px; width: 44px; height: 44px; box-sizing: border-box; border-radius: 50%;
  display: grid; place-items: center; background: var(--sb-tone); color: var(--primary-foreground); cursor: pointer;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 6px 12px -6px color-mix(in srgb, var(--sb-tone) 80%, transparent);
  transform: scale(0) rotate(-60deg); opacity: 0; pointer-events: none;
  transition: transform 300ms cubic-bezier(.5,0,.6,1), opacity 160ms;
}
.kerf-sub-pill[data-phase="open"] .kerf-sub-go, .kerf-sub-pill[data-phase="loading"] .kerf-sub-go, .kerf-sub-pill[data-phase="error"] .kerf-sub-go {
  transform: none; opacity: 1; pointer-events: auto; transition: transform 520ms 200ms ${SPRING}, opacity 160ms 200ms;
}
.kerf-sub-go:active { transform: scale(.88) !important; transition-duration: 90ms !important; transition-delay: 0s !important; }
.kerf-sub-go:focus-visible { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--sb-tone); }
.kerf-sub-pill[data-phase="loading"] .kerf-sub-go { cursor: progress; }
.kerf-sub-go svg { display: block; overflow: visible; }
.kerf-sub-go path, .kerf-sub-ring, .kerf-sub-tick { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.kerf-sub-arrow { stroke-dasharray: 1 1; stroke-dashoffset: 0; transition: stroke-dashoffset 260ms ease-in, opacity 200ms; }
.kerf-sub-pill[data-phase="loading"] .kerf-sub-arrow { stroke-dashoffset: 1; opacity: 0; }
.kerf-sub-spin { transform-origin: 10px 10px; }
.kerf-sub-pill[data-phase="loading"] .kerf-sub-spin { animation: kerf-sub-rot 760ms linear infinite; }
@keyframes kerf-sub-rot { to { transform: rotate(1turn); } }
.kerf-sub-ring { stroke-dasharray: 0 100; opacity: 0; transform: rotate(-90deg); transform-origin: 10px 10px; transition: stroke-dasharray 300ms ease-out 120ms, opacity 160ms; }
.kerf-sub-pill[data-phase="loading"] .kerf-sub-ring { stroke-dasharray: 28 100; opacity: 1; }

/* success: the check draws itself, then the line */
.kerf-sub-done { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 0 26px 0 20px; pointer-events: none; opacity: 0; transition: opacity 120ms; }
.kerf-sub-pill[data-phase="success"] .kerf-sub-done { opacity: 1; transition-delay: 160ms; }
.kerf-sub-done svg { display: block; overflow: visible; flex: none; }
.kerf-sub-tick { stroke-dasharray: 1 1; stroke-dashoffset: 1; }
.kerf-sub-pill[data-phase="success"] .kerf-sub-tick { stroke-dashoffset: 0; transition: stroke-dashoffset 340ms cubic-bezier(.3,.7,.3,1) 260ms; }
.kerf-sub-done-text { display: inline-block; }
.kerf-sub-pill[data-phase="success"] .kerf-sub-done-text { animation: kerf-sub-text 460ms 200ms cubic-bezier(.3,1.5,.5,1) both; }
@keyframes kerf-sub-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

.kerf-sub-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-sub-m { display: inline-flex; align-items: center; gap: 8px; height: 56px; box-sizing: border-box; padding: 0 30px; font-size: 16px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap; }
.kerf-sub-m[data-twin="success"] { padding: 0 26px 0 20px; }
.kerf-sub-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-sub-pill, .kerf-sub-label, .kerf-sub-input, .kerf-sub-go, .kerf-sub-done, .kerf-sub-arrow, .kerf-sub-ring, .kerf-sub-tick { transition-duration: 1ms !important; transition-delay: 0s !important; }
  .kerf-sub-done-text, .kerf-sub-hint > span, .kerf-sub-dot { animation: none !important; }
  .kerf-sub-pill[data-phase="loading"] .kerf-sub-spin { animation-duration: 1.6s; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-subscribe-button', css: CSS }

export const subscribeButtonStyles = tv({ base: 'kerf-sub' })
