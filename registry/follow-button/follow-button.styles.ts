import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'
const POP = 'cubic-bezier(.3,1.7,.5,1)'

/** The stylesheet the markup relies on. Rendered by the component itself. */
const CSS = `
.kerf-fb {
  --fb-h: 48px; --fb-ok: #12a150; --fb-err: var(--destructive); --fb-mute: var(--muted-foreground);
  position: relative; display: inline-grid; justify-items: center; gap: 12px; font-family: inherit; color: var(--foreground);
}
.kerf-fb[data-size="sm"] { --fb-h: 38px; gap: 9px; }

/* The button. Its width is the exact width of its next label. */
.kerf-fb-btn {
  all: unset; box-sizing: border-box; position: relative; flex: none; height: var(--fb-h); border-radius: 99px; overflow: hidden;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 22px 0 17px;
  background: var(--primary); color: var(--primary-foreground); font-size: 15px; font-weight: 500; letter-spacing: -.01em; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent;
  box-shadow: inset 0 0 0 0 transparent, inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 12px 22px -14px color-mix(in srgb, var(--primary) 80%, transparent);
  transition: width 520ms ${SPRING}, background-color 260ms, color 260ms, box-shadow 260ms, padding 300ms, transform 220ms ${POP};
}
.kerf-fb[data-size="sm"] .kerf-fb-btn { font-size: 14px; padding: 0 18px 0 14px; gap: 7px; }
.kerf-fb-btn[data-avatar] { padding-left: 7px; gap: 9px; }
.kerf-fb-btn:active, .kerf-fb-btn[data-press] { transform: scale(.94); transition-duration: 520ms, 260ms, 260ms, 260ms, 300ms, 90ms; }
.kerf-fb-btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.kerf-fb-btn[data-pending] { cursor: progress; }

/* quieter once followed: the secondary look */
.kerf-fb-btn[data-look="following"] { background: transparent; color: var(--foreground); box-shadow: inset 0 0 0 1.5px var(--border), inset 0 1px 0 transparent, 0 1px 2px transparent, 0 12px 22px -14px transparent; }
/* destructive tint on the way out, and after a failed try */
.kerf-fb-btn[data-look="unfollow"], .kerf-fb-btn[data-look="retry"] {
  background: color-mix(in srgb, var(--fb-err) 9%, transparent); color: var(--fb-err);
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--fb-err) 46%, transparent), inset 0 1px 0 transparent, 0 1px 2px transparent, 0 12px 22px -14px transparent;
}

/* the avatar, and the little check that lands on it */
.kerf-fb-av {
  position: relative; flex: none; width: calc(var(--fb-h) - 14px); height: calc(var(--fb-h) - 14px); border-radius: 99px;
  display: grid; place-items: center; background: var(--muted); color: var(--muted-foreground); font-size: 12px; font-weight: 600; letter-spacing: 0; text-transform: uppercase;
}
.kerf-fb-av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
.kerf-fb-badge {
  position: absolute; right: -3px; bottom: -3px; width: 17px; height: 17px; border-radius: 99px; display: grid; place-items: center;
  background: var(--fb-ok); color: #fff; box-shadow: 0 0 0 2px var(--background); transform: scale(0); transition: transform 200ms ease-in;
}
.kerf-fb-badge svg { width: 11px; height: 11px; overflow: visible; }
.kerf-fb-badge path { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; transition: stroke-dashoffset 160ms; }
.kerf-fb-btn[data-look="following"] .kerf-fb-badge, .kerf-fb-btn[data-look="unfollow"] .kerf-fb-badge { transform: none; transition: transform 460ms ${POP} 120ms; }
.kerf-fb-btn[data-look="following"] .kerf-fb-badge path, .kerf-fb-btn[data-look="unfollow"] .kerf-fb-badge path { stroke-dashoffset: 0; transition: stroke-dashoffset 300ms cubic-bezier(.3,.7,.3,1) 300ms; }

/* the icon: a plus that turns into a check, a cross on the way out, a ring while waiting */
.kerf-fb-ico { position: relative; width: 18px; height: 18px; flex: none; }
.kerf-fb-ico svg { display: block; width: 100%; height: 100%; overflow: visible; }
.kerf-fb-ico path, .kerf-fb-ring { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.kerf-fb-plus { transform-origin: 10px 10px; transition: transform 460ms ${SPRING}, opacity 180ms; }
.kerf-fb-btn:not([data-look="idle"]) .kerf-fb-plus, .kerf-fb-btn[data-pending] .kerf-fb-plus { transform: rotate(90deg) scale(.2); opacity: 0; }
.kerf-fb-check, .kerf-fb-x, .kerf-fb-retry { stroke-dasharray: 1 1; stroke-dashoffset: 1; transition: stroke-dashoffset 140ms ease-in; }
.kerf-fb-ico .kerf-fb-check { stroke: var(--fb-ok); }
.kerf-fb-btn[data-look="following"]:not([data-pending]) .kerf-fb-check { stroke-dashoffset: 0; transition: stroke-dashoffset 340ms cubic-bezier(.3,.7,.3,1) 150ms; }
.kerf-fb-btn[data-look="unfollow"]:not([data-pending]) .kerf-fb-x { stroke-dashoffset: 0; transition: stroke-dashoffset 280ms cubic-bezier(.3,.7,.3,1) 100ms; }
.kerf-fb-btn[data-look="retry"]:not([data-pending]) .kerf-fb-retry { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms cubic-bezier(.3,.7,.3,1) 160ms; }
.kerf-fb-btn[data-look="retry"]:not([data-pending]) .kerf-fb-retry-h { transition-delay: 420ms; transition-duration: 160ms; }
.kerf-fb-spin { transform-origin: 10px 10px; }
.kerf-fb-ring { stroke-dasharray: 28 100; transform: rotate(-90deg); transform-origin: 10px 10px; opacity: 0; transition: opacity 160ms; }
.kerf-fb-btn[data-pending] .kerf-fb-ring { opacity: 1; }
.kerf-fb-btn[data-pending] .kerf-fb-spin { animation: kerf-fb-rot 760ms linear infinite; }
@keyframes kerf-fb-rot { to { transform: rotate(1turn); } }

.kerf-fb-text { display: inline-block; animation: kerf-fb-text 460ms cubic-bezier(.3,1.5,.5,1) both; }
@keyframes kerf-fb-text { from { opacity: 0; transform: translateY(12px) scale(.9); } }

/* followers: the number rolls by one */
.kerf-fb-hint { margin: 0; display: inline-flex; gap: .32em; height: 18px; font-size: 13px; line-height: 18px; color: var(--fb-mute); font-variant-numeric: tabular-nums; white-space: nowrap; }
.kerf-fb-roll { display: inline-grid; overflow: hidden; height: 18px; color: var(--foreground); font-weight: 600; }
.kerf-fb-num { grid-area: 1 / 1; text-align: center; will-change: transform; }

.kerf-fb-measure { position: absolute; left: 0; top: 0; width: 0; height: 0; overflow: hidden; visibility: hidden; pointer-events: none; }
.kerf-fb-measure .kerf-fb-btn { width: auto; transition: none; }
.kerf-fb-measure .kerf-fb-text { animation: none; }
.kerf-fb-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.kerf-fb[data-init] * { transition: none !important; animation: none !important; }

@media (prefers-reduced-motion: reduce) {
  .kerf-fb-btn { transition: background-color 200ms, color 200ms, box-shadow 200ms; }
  .kerf-fb-btn:active, .kerf-fb-btn[data-press] { transform: none; }
  .kerf-fb-text { animation: none; }
  .kerf-fb-plus, .kerf-fb-badge, .kerf-fb-check, .kerf-fb-x, .kerf-fb-retry { transition-duration: 1ms !important; transition-delay: 0s !important; }
  .kerf-fb-btn[data-pending] .kerf-fb-spin { animation-duration: 1.6s; }
}
`

export const stylesheet = { id: 'kerf-follow-button', css: CSS }

export const followButtonStyles = tv({ base: 'kerf-fb' })
