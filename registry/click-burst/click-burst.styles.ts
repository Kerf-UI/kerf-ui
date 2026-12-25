import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/**
 * Every burst is a pre-built span that stays out of rendering until a click gives it a run.
 * `data-run` is `a` or `b`: the two names hold the same keyframes, so switching one for the
 * other restarts a burst that is still flying, with no layout read in between.
 * Strokes alternate Kerf red and ink; the cut end is the saw cut of the Kerf mark.
 */
const CSS = `
.kerf-cb-layer { position: absolute; inset: 0; z-index: 30; pointer-events: none; }
.kerf-cb-burst { display: none; position: absolute; left: 0; top: 0; width: 0; height: 0; }
.kerf-cb-burst[data-run] { display: block; }
.kerf-cb-burst i {
  position: absolute; left: 0; top: -1px; width: 14px; height: 2px; transform-origin: 0 50%;
  background: var(--cb-color, var(--primary)); clip-path: polygon(0 0, 100% 0, calc(100% - 2px) 100%, 0 100%);
}
.kerf-cb-burst i:nth-child(even) { background: var(--cb-color, var(--foreground)); }
.kerf-cb-burst b {
  position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; box-sizing: border-box;
  border: 1px solid var(--cb-color, var(--primary)); border-radius: var(--radius);
}
.kerf-cb-burst[data-run="a"] i { animation: kerf-cb-fly-a 520ms cubic-bezier(.15,.8,.3,1) forwards; }
.kerf-cb-burst[data-run="b"] i { animation: kerf-cb-fly-b 520ms cubic-bezier(.15,.8,.3,1) forwards; }
.kerf-cb-burst[data-run="a"] b { animation: kerf-cb-pop-a 520ms ${SPRING} forwards, kerf-cb-fade-a 420ms ease-out forwards; }
.kerf-cb-burst[data-run="b"] b { animation: kerf-cb-pop-b 520ms ${SPRING} forwards, kerf-cb-fade-b 420ms ease-out forwards; }
@keyframes kerf-cb-fly-a { from { transform: translateX(6px) scaleX(.2); opacity: 1; } 45% { transform: translateX(calc(var(--l) * .55)) scaleX(1); opacity: 1; } to { transform: translateX(var(--l)) scaleX(0); opacity: 0; } }
@keyframes kerf-cb-fly-b { from { transform: translateX(6px) scaleX(.2); opacity: 1; } 45% { transform: translateX(calc(var(--l) * .55)) scaleX(1); opacity: 1; } to { transform: translateX(var(--l)) scaleX(0); opacity: 0; } }
@keyframes kerf-cb-pop-a { from { transform: scale(.2); } to { transform: scale(1); } }
@keyframes kerf-cb-pop-b { from { transform: scale(.2); } to { transform: scale(1); } }
@keyframes kerf-cb-fade-a { from { opacity: .9; } to { opacity: 0; } }
@keyframes kerf-cb-fade-b { from { opacity: .9; } to { opacity: 0; } }
`

export const stylesheet = { id: 'kerf-click-burst', css: CSS }

export const clickBurstStyles = tv({ base: 'relative size-full overflow-hidden' })
