import { tv } from 'tailwind-variants'

/** The stylesheet the classes below belong to. Added to the document once, on first import. */
const CSS = `
.kerf-sfl { --sfl-ink: var(--foreground); --sfl-dim: var(--muted-foreground);
  position: relative; display: flex; align-items: center; justify-content: space-between; gap: 18px;
  width: 364px; max-width: 100%; height: 244px; box-sizing: border-box; padding: 0 6px 0 10px;
  font-family: inherit; color: var(--sfl-ink); -webkit-font-smoothing: antialiased; user-select: none; -webkit-user-select: none; }
.kerf-sfl *, .kerf-sfl *::before, .kerf-sfl *::after { box-sizing: border-box; }
.kerf-sfl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.kerf-sfl-left { position: relative; flex: 1; min-width: 0; height: 100%; }
.kerf-sfl-count { position: absolute; left: 2px; top: 6px; font-size: 12px; letter-spacing: .04em; font-variant-numeric: tabular-nums; color: var(--sfl-dim); }
.kerf-sfl-count-n { color: var(--sfl-ink); font-weight: 500; }

.kerf-sfl-drum { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; perspective: 520px; perspective-origin: 12% 50%;
  -webkit-mask-image: linear-gradient(to bottom, transparent 4%, #000 30%, #000 70%, transparent 96%);
  mask-image: linear-gradient(to bottom, transparent 4%, #000 30%, #000 70%, transparent 96%); }
.kerf-sfl-line { position: absolute; left: 0; top: 50%; margin-top: -30px; height: 60px; display: flex; flex-direction: column; justify-content: center;
  transform-origin: 0 50%; will-change: transform, opacity; white-space: nowrap; --sfl-near: 0; }
.kerf-sfl-name { display: inline-flex; align-items: center; gap: 10px; font-size: 42px; line-height: 1; font-weight: 500; letter-spacing: -0.035em; }
.kerf-sfl-detail { margin-top: 7px; padding-left: 3px; font-size: 13.5px; font-weight: 400; color: var(--sfl-dim); font-variant-numeric: tabular-nums;
  opacity: var(--sfl-near); transform: translateY(calc((1 - var(--sfl-near)) * -6px)); }
.kerf-sfl-tick { width: 22px; height: 22px; flex: none; fill: none; stroke: var(--sfl-accent); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 1 1; stroke-dashoffset: 1; transition: stroke-dashoffset 160ms ease-in; }
.kerf-sfl-line[data-state="done"] .kerf-sfl-tick { stroke-dashoffset: 0; transition: stroke-dashoffset 360ms cubic-bezier(.3,1.3,.5,1) 120ms; }

.kerf-sfl-right { position: relative; flex: none; width: 104px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
.kerf-sfl-go { position: relative; width: 104px; height: 104px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--primary-foreground); cursor: pointer;
  -webkit-tap-highlight-color: transparent; transition: transform 320ms cubic-bezier(.3,1.5,.5,1); }
.kerf-sfl-go:active { transform: scale(.94); transition-duration: 90ms; }
.kerf-sfl-go:focus-visible, .kerf-sfl-back:focus-visible { outline: 2px solid var(--sfl-accent); outline-offset: 3px; }
.kerf-sfl-ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); overflow: visible; }
.kerf-sfl-ring circle { fill: none; stroke-width: 3; }
.kerf-sfl-ring-bed { stroke: color-mix(in srgb, var(--foreground) 9%, transparent); }
.kerf-sfl-ring-fill { stroke: var(--sfl-accent); stroke-linecap: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; }
.kerf-sfl-core { position: absolute; inset: 13px; border-radius: 50%; background: var(--sfl-accent); display: grid; place-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 8px 18px -8px rgba(0,0,0,.45);
  transition: inset 420ms cubic-bezier(.3,1.5,.5,1); }
.kerf-sfl[data-done] .kerf-sfl-core { inset: 6px; }
.kerf-sfl-core svg { grid-area: 1 / 1; width: 28px; height: 28px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.kerf-sfl-arrow { transition: transform 300ms cubic-bezier(.3,1.5,.5,1), opacity 160ms; }
.kerf-sfl-go:hover .kerf-sfl-arrow { transform: translateX(3px); }
.kerf-sfl[data-done] .kerf-sfl-arrow { transform: translateX(16px); opacity: 0; }
.kerf-sfl-check path { stroke-dasharray: 1 1; stroke-dashoffset: 1; transition: stroke-dashoffset 120ms; }
.kerf-sfl[data-done] .kerf-sfl-check path { stroke-dashoffset: 0; transition: stroke-dashoffset 380ms cubic-bezier(.3,1.2,.5,1) 140ms; }

.kerf-sfl-back { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 12px 0 9px; border: 0; border-radius: 999px; background: color-mix(in srgb, var(--foreground) 6%, transparent);
  font: inherit; font-size: 13px; font-weight: 500; color: var(--sfl-ink); cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: transform 300ms cubic-bezier(.3,1.5,.5,1), opacity 200ms, background-color 160ms; }
.kerf-sfl-back svg { width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.kerf-sfl-back:hover { background: color-mix(in srgb, var(--foreground) 10%, transparent); }
.kerf-sfl-back:active { transform: scale(.94); transition-duration: 90ms; }
.kerf-sfl-back:disabled { opacity: .32; cursor: default; transform: none; }

@media (prefers-reduced-motion: reduce) {
  .kerf-sfl-go, .kerf-sfl-core, .kerf-sfl-arrow, .kerf-sfl-back, .kerf-sfl-tick, .kerf-sfl-check path { transition: none !important; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-stepper-flow', css: CSS }

export const stepperFlowStyles = tv({ base: 'kerf-sfl' })
