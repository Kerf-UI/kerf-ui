import { tv } from 'tailwind-variants'

/** The stylesheet the markup relies on. Added to the document once, on first import. */
const CSS = `
.kerf-cpf {
  --cpf-ink: var(--foreground);
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 54px;
  padding: 0 7px 0 18px;
  border-radius: 15px;
  background: var(--card);
  color: var(--cpf-ink);
  font-family: inherit;
  box-shadow:
    inset 0 0 0 1px var(--border),
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 10px 24px -16px rgba(0, 0, 0, 0.18);
  transition: box-shadow 500ms ease;
  /* the whole field takes the hit when it copies, and springs back */
  animation-duration: 520ms;
  animation-timing-function: cubic-bezier(.3, 1.6, .5, 1);
}
@keyframes kerf-cpf-thunk-a { 0% { transform: scale(1); } 22% { transform: scale(.972); } 100% { transform: scale(1); } }
@keyframes kerf-cpf-thunk-b { 0% { transform: scale(1); } 22% { transform: scale(.972); } 100% { transform: scale(1); } }
.kerf-cpf[data-state="copied"] {
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--cpf-tone) 18%, transparent),
    0 1px 2px rgba(0, 0, 0, 0.04),
    0 10px 24px -16px rgba(0, 0, 0, 0.18);
  transition-duration: 140ms;
}
.kerf-cpf-prompt {
  font: 400 14px/1 ui-monospace, "SF Mono", Menlo, monospace;
  color: color-mix(in srgb, var(--muted-foreground) 75%, transparent);
  margin-right: 10px;
  user-select: none;
  -webkit-user-select: none;
}
.kerf-cpf-cmd { position: relative; display: inline-flex; margin-right: 14px; }
.kerf-cpf-code {
  position: relative;
  font: 500 14px/1.5 ui-monospace, "SF Mono", Menlo, monospace;
  letter-spacing: -0.01em;
  white-space: nowrap;
  color: var(--cpf-ink);
}
.kerf-cpf-dim { color: var(--muted-foreground); }
.kerf-cpf-code::selection, .kerf-cpf-code *::selection { background: color-mix(in srgb, var(--cpf-tone) 22%, transparent); }

/* The sweep: a selection-coloured band that wipes in left to right, then fades. */
.kerf-cpf-sweep {
  position: absolute;
  inset: -1px -4px;
  border-radius: 5px;
  background: color-mix(in srgb, var(--cpf-tone) 10%, transparent);
  clip-path: inset(0 100% 0 0 round 5px);
  animation: kerf-cpf-sweep 900ms cubic-bezier(.3, .7, .2, 1) forwards;
  pointer-events: none;
}
@keyframes kerf-cpf-sweep {
  0%   { clip-path: inset(0 100% 0 0 round 5px); opacity: 1; }
  32%  { clip-path: inset(0 0 0 0 round 5px); opacity: 1; }
  60%  { clip-path: inset(0 0 0 0 round 5px); opacity: 1; }
  100% { clip-path: inset(0 0 0 0 round 5px); opacity: 0; }
}

.kerf-cpf-btnwrap { position: relative; display: inline-grid; }
.kerf-cpf-btn {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: var(--secondary);
  color: var(--muted-foreground);
  cursor: pointer;
  box-shadow: none;
  transition: background-color 220ms ease, color 220ms ease, transform 300ms cubic-bezier(.3, 1.5, .5, 1), box-shadow 220ms ease;
  -webkit-tap-highlight-color: transparent;
}
.kerf-cpf-btn:hover { background: color-mix(in srgb, var(--foreground) 6%, var(--secondary)); color: var(--cpf-ink); }
.kerf-cpf-btn:active, .kerf-cpf-btn[data-pressed="true"] { transform: scale(0.9); transition-duration: 90ms; }
.kerf-cpf-btn[data-pressed="true"] { background: color-mix(in srgb, var(--foreground) 6%, var(--secondary)); color: var(--cpf-ink); }
.kerf-cpf-btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
.kerf-cpf[data-state="copied"] .kerf-cpf-btn {
  background: var(--cpf-tone);
  color: var(--primary-foreground);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 10px -6px color-mix(in srgb, var(--cpf-tone) 70%, transparent);
}

/* The icon: the front square un-draws, the back one tucks away, the check draws in. */
.kerf-cpf-icon { display: block; overflow: visible; }
.kerf-cpf-copy {
  transform-origin: 12px 12px;
  transition: transform 380ms cubic-bezier(.3, 1.4, .5, 1), opacity 220ms ease;
}
.kerf-cpf-front {
  stroke-dasharray: 1 2;
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 260ms cubic-bezier(.5, 0, .2, 1);
}
.kerf-cpf-back { transition: opacity 200ms ease; }
.kerf-cpf-check {
  stroke-dasharray: 1 2;
  stroke-dashoffset: 1;
  opacity: 0;
  transition: stroke-dashoffset 120ms ease-in, opacity 120ms ease-in;
}
.kerf-cpf[data-state="copied"] .kerf-cpf-copy { transform: scale(0.7) rotate(-8deg); opacity: 0; transition-duration: 260ms, 180ms; }
.kerf-cpf[data-state="copied"] .kerf-cpf-front { stroke-dashoffset: -1; }
.kerf-cpf[data-state="copied"] .kerf-cpf-back { opacity: 0; }
.kerf-cpf[data-state="copied"] .kerf-cpf-check {
  stroke-dashoffset: 0;
  opacity: 1;
  transition: stroke-dashoffset 340ms 90ms cubic-bezier(.6, 0, .2, 1), opacity 60ms 90ms linear;
}

/* The tag rises out of the button with a little overshoot, and leaves
   faster, drifting on upwards. (It only exists after the first copy, so the
   page never plays the exit on load.) */
.kerf-cpf-tag {
  position: absolute;
  left: 50%;
  bottom: calc(100% + 10px);
  padding: 6px 9px;
  border-radius: 8px;
  background: var(--cpf-ink);
  color: var(--background);
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.005em;
  white-space: nowrap;
  pointer-events: none;
  transform-origin: 50% 100%;
  box-shadow: 0 6px 14px -8px rgba(0, 0, 0, 0.4);
}
.kerf-cpf-tag::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 100%;
  width: 8px;
  height: 8px;
  background: inherit;
  border-radius: 0 0 2px 0;
  transform: translate(-50%, -5px) rotate(45deg);
}
.kerf-cpf-tag[data-show="true"] { animation: kerf-cpf-in 520ms 40ms cubic-bezier(.2, .8, .3, 1) both; }
.kerf-cpf-tag[data-show="false"] { animation: kerf-cpf-out 180ms ease-in forwards; }
@keyframes kerf-cpf-in {
  0%   { opacity: 0; transform: translate(-50%, 12px) scale(0.6); }
  45%  { opacity: 1; transform: translate(-50%, -4px) scale(1.07); }
  72%  { opacity: 1; transform: translate(-50%, 1px) scale(0.985); }
  100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
}
@keyframes kerf-cpf-out {
  from { opacity: 1; transform: translate(-50%, 0) scale(1); }
  to   { opacity: 0; transform: translate(-50%, -6px) scale(0.97); }
}

.kerf-cpf-sr {
  position: absolute;
  width: 1px; height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@keyframes kerf-cpf-glow { from { opacity: 1; } to { opacity: 0; } }
@keyframes kerf-cpf-fade { from { opacity: 0; transform: translate(-50%, 0); } to { opacity: 1; transform: translate(-50%, 0); } }

@media (prefers-reduced-motion: reduce) {
  .kerf-cpf { animation: none !important; }
  .kerf-cpf-sweep { clip-path: none; animation: kerf-cpf-glow 900ms ease forwards; }
  .kerf-cpf-copy, .kerf-cpf-front, .kerf-cpf-check, .kerf-cpf-btn { transition-duration: 1ms !important; transition-delay: 0ms !important; }
  .kerf-cpf-tag[data-show="true"] { animation: kerf-cpf-fade 120ms ease both; }
  .kerf-cpf-tag[data-show="false"] { animation: kerf-cpf-fade 120ms ease reverse forwards; }
  .kerf-cpf[data-state="copied"] .kerf-cpf-copy { transform: none; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-copy-field', css: CSS }

export const copyFieldStyles = tv({ base: 'kerf-cpf' })
