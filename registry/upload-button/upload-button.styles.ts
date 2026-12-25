import { tv } from 'tailwind-variants'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-upl {
  --ub-tone: var(--primary); --ub-fg: var(--primary-foreground);
  --ub-ok: #12a150; --ub-err: var(--destructive); --ub-mute: var(--muted-foreground);
  --ub-h: 56px; --ub-fs: 16px; --ub-chip: 36px; --ub-inset: 10px; --ub-pl: 20px; --ub-pr: 26px;
  position: relative; width: 300px; box-sizing: border-box; padding: 26px 0 0; font-family: inherit; color: var(--foreground);
  display: grid; justify-items: center; gap: 12px;
}
.kerf-upl[data-variant="secondary"] { --ub-tone: var(--secondary); --ub-fg: var(--secondary-foreground); }
.kerf-upl[data-size="sm"] { --ub-h: 40px; --ub-fs: 14px; --ub-chip: 28px; --ub-inset: 6px; --ub-pl: 15px; --ub-pr: 20px; padding-top: 14px; }
.kerf-upl-hint { margin: 0; height: 18px; font-size: 13px; line-height: 18px; color: var(--ub-mute); font-variant-numeric: tabular-nums; text-align: center; }
.kerf-upl-hint > span { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; animation: kerf-upl-hint 420ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-upl-hint .kerf-upl-why { color: var(--ub-err); }
.kerf-upl-dot { width: 6px; height: 6px; border-radius: 6px; background: color-mix(in srgb, var(--muted-foreground) 55%, transparent); flex: none; transition: background-color 200ms; }
.kerf-upl[data-phase="loading"] .kerf-upl-dot { background: var(--primary); animation: kerf-upl-beat 700ms ease-in-out infinite alternate; }
.kerf-upl[data-phase="done"] .kerf-upl-dot { background: var(--ub-ok); }
.kerf-upl[data-phase="error"] .kerf-upl-dot { background: var(--ub-err); }
@keyframes kerf-upl-beat { to { opacity: .25; transform: scale(.7); } }
@keyframes kerf-upl-hint { from { opacity: 0; transform: translateY(7px) scale(.96); } }
.kerf-upl-sample { all: unset; box-sizing: border-box; height: 18px; font-size: 13px; line-height: 18px; color: var(--ub-mute); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: color-mix(in srgb, var(--ub-mute) 45%, transparent); border-radius: 4px; transition: color 160ms, opacity 200ms; }
.kerf-upl-sample:hover { color: var(--foreground); }
.kerf-upl-sample:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring); }
.kerf-upl:not([data-phase="idle"]) .kerf-upl-sample { opacity: 0; pointer-events: none; }

/* The pill. Its width is the exact width of its next state. */
.kerf-upl-pill {
  position: relative; flex: none; box-sizing: border-box; height: var(--ub-h); border-radius: 99px; overflow: hidden; isolation: isolate;
  display: inline-flex; align-items: center; background: var(--ub-tone); color: var(--ub-fg);
  font-size: var(--ub-fs); font-weight: 500; letter-spacing: -.01em; white-space: nowrap; font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--ub-tone) 80%, transparent);
  transition: width 520ms cubic-bezier(.3,1.5,.4,1), background-color 260ms, color 260ms, transform 260ms cubic-bezier(.3,1.7,.5,1), box-shadow 260ms;
}
.kerf-upl[data-variant="secondary"] .kerf-upl-pill { box-shadow: inset 0 0 0 1px var(--border), 0 1px 2px rgba(0,0,0,.1); }
.kerf-upl-pill:has(.kerf-upl-main:active), .kerf-upl-pill[data-press] { transform: scale(.94); transition-duration: 520ms, 260ms, 260ms, 90ms, 260ms; }
.kerf-upl-pill:has(.kerf-upl-main:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ub-tone); }
.kerf-upl[data-variant="secondary"] .kerf-upl-pill:has(.kerf-upl-main:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring); }
.kerf-upl-pill[data-phase="loading"] { transition: width 460ms cubic-bezier(.3,1.5,.4,1), background-color 260ms, color 260ms, transform 160ms; }
.kerf-upl-pill[data-phase="done"] { background: var(--ub-ok); color: var(--background); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--ub-ok); }
.kerf-upl-pill[data-phase="done"]:has(.kerf-upl-main:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ub-ok); }
.kerf-upl-pill[data-phase="error"] { background: var(--ub-err); color: var(--background); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 14px 26px -14px var(--ub-err); }
.kerf-upl-pill[data-phase="error"]:has(.kerf-upl-main:focus-visible) { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ub-err); }
/* a file is hovering: the pill swells and asks for it */
.kerf-upl-pill[data-drag][data-phase] { background: var(--ub-tone); color: var(--ub-fg); transform: scale(1.07); box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 0 0 5px color-mix(in srgb, var(--ub-tone) 26%, transparent), 0 18px 30px -14px color-mix(in srgb, var(--ub-tone) 85%, transparent); }

.kerf-upl-main { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 8px; height: 100%; cursor: pointer; padding: 0 var(--ub-pr) 0 var(--ub-pl); }
.kerf-upl-pill:not([data-phase="idle"]):not([data-drag]) .kerf-upl-main { padding: 0 0 0 var(--ub-inset); gap: 10px; }
.kerf-upl-pill[data-phase="loading"] .kerf-upl-main { cursor: progress; }
.kerf-upl-pill[data-phase="done"] .kerf-upl-main { cursor: default; }

.kerf-upl-lead { display: flex; align-items: center; gap: 8px; }
.kerf-upl-pill:not([data-phase="idle"]):not([data-drag]) .kerf-upl-lead { display: none; }
.kerf-upl-ico { width: 24px; height: 24px; flex: none; display: block; }
.kerf-upl-ico svg { display: block; overflow: visible; }
.kerf-upl-ico path, .kerf-upl-tail path, .kerf-upl-tail circle, .kerf-upl-x path { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.kerf-upl-text { display: inline-block; animation: kerf-upl-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
@keyframes kerf-upl-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }
.kerf-upl-up { animation: kerf-upl-up 520ms cubic-bezier(.3,1.5,.5,1) both; }
@keyframes kerf-upl-up { from { opacity: 0; transform: translateY(8px); } }
.kerf-upl-pill[data-drag] .kerf-upl-up { animation: kerf-upl-bounce 760ms cubic-bezier(.5,0,.5,1) infinite alternate; }
@keyframes kerf-upl-bounce { to { transform: translateY(-3px); } }

/* the file chip: type icon and a short name */
.kerf-upl-chip { display: none; align-items: center; gap: 8px; height: var(--ub-chip); padding: 0 14px 0 11px; border-radius: 99px; font-size: 14px; background: color-mix(in srgb, var(--ub-fg) 16%, transparent); transition: background-color 260ms; animation: kerf-upl-chip 520ms cubic-bezier(.3,1.5,.5,1) both; }
.kerf-upl-pill:not([data-phase="idle"]):not([data-drag]) .kerf-upl-chip { display: flex; }
.kerf-upl-pill[data-phase="done"] .kerf-upl-chip, .kerf-upl-pill[data-phase="error"] .kerf-upl-chip { background: color-mix(in srgb, var(--background) 18%, transparent); }
@keyframes kerf-upl-chip { from { opacity: 0; transform: translateX(-10px) scale(.9); } }
.kerf-upl-kind { width: 18px; height: 18px; flex: none; }
.kerf-upl-kind svg { display: block; overflow: visible; }
.kerf-upl-kind path, .kerf-upl-kind rect, .kerf-upl-kind circle { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.kerf-upl-chip[data-kind="file"] [data-k]:not([data-k="file"]), .kerf-upl-chip[data-kind="image"] [data-k]:not([data-k="image"]), .kerf-upl-chip[data-kind="video"] [data-k]:not([data-k="video"]) { display: none; }
.kerf-upl-name { max-width: 190px; overflow: hidden; text-overflow: ellipsis; }

/* the tail: a progress ring that closes into a check, or a retry arrow */
.kerf-upl-tail { display: none; width: 24px; height: 24px; flex: none; }
.kerf-upl-pill:not([data-phase="idle"]):not([data-drag]) .kerf-upl-tail { display: block; }
.kerf-upl-tail svg { display: block; overflow: visible; }
.kerf-upl-track { opacity: .28; transition: opacity 260ms; }
.kerf-upl-ring { stroke-dasharray: 100 100; stroke-dashoffset: calc(100 - max(var(--p, 0) * 100, 5)); opacity: 1; transform: rotate(-90deg); transform-origin: 10px 10px; transition: stroke-dashoffset 120ms linear, opacity 260ms 180ms; }
.kerf-upl-pill[data-phase="done"] .kerf-upl-ring, .kerf-upl-pill[data-phase="error"] .kerf-upl-ring, .kerf-upl-pill[data-phase="done"] .kerf-upl-track, .kerf-upl-pill[data-phase="error"] .kerf-upl-track { opacity: 0; }
.kerf-upl-pill[data-phase="done"] .kerf-upl-ring { stroke-dashoffset: 0; }
.kerf-upl-check, .kerf-upl-retry { stroke-dasharray: 1 2; stroke-dashoffset: 1; }
.kerf-upl-pill[data-phase="done"] .kerf-upl-check { stroke-dashoffset: 0; transition: stroke-dashoffset 340ms cubic-bezier(.3,.7,.3,1) 200ms; }
.kerf-upl-pill[data-phase="error"] .kerf-upl-retry { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms cubic-bezier(.3,.7,.3,1) 220ms; }
.kerf-upl-pill[data-phase="error"] .kerf-upl-retry-h { transition-delay: 480ms; transition-duration: 160ms; }
.kerf-upl-pill[data-phase="error"] .kerf-upl-main { cursor: pointer; }

/* the clear button */
.kerf-upl-x { all: unset; box-sizing: border-box; display: none; width: 28px; height: 28px; margin: 0 calc(var(--ub-inset) + 2px) 0 4px; flex: none; border-radius: 99px; align-items: center; justify-content: center; cursor: pointer; transition: background-color 160ms, transform 200ms cubic-bezier(.3,1.7,.5,1); }
.kerf-upl-pill:not([data-phase="idle"]):not([data-drag]) .kerf-upl-x { display: inline-flex; animation: kerf-upl-chip 520ms cubic-bezier(.3,1.5,.5,1) 80ms both; }
.kerf-upl-x svg { display: block; }
.kerf-upl-x:hover { background: color-mix(in srgb, currentColor 18%, transparent); }
.kerf-upl-x:active { transform: scale(.88); }
.kerf-upl-x:focus-visible { box-shadow: 0 0 0 2px currentColor; }

.kerf-upl-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-upl-pill-m { width: auto; transition: none; }
.kerf-upl-pill-m * { animation: none !important; }
.kerf-upl-input { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); opacity: 0; pointer-events: none; }
.kerf-upl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .kerf-upl-pill, .kerf-upl-pill[data-phase] { transition: background-color 200ms, color 200ms; }
  .kerf-upl-pill[data-drag][data-phase] { transform: none; }
  .kerf-upl-text, .kerf-upl-hint > span, .kerf-upl-dot, .kerf-upl-chip, .kerf-upl-up, .kerf-upl-x { animation: none !important; }
  .kerf-upl-ring, .kerf-upl-check, .kerf-upl-retry { transition: none !important; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-upload-button', css: CSS }

export const uploadButtonStyles = tv({ base: 'kerf-upl' })
