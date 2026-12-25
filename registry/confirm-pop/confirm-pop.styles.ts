import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(0.3, 1.65, 0.45, 1)'

/** The stylesheet the markup relies on. Added to the document once, on first import. */
const CSS = `
.kerf-cfp { width: 100%; display: grid; place-items: center; container-type: inline-size; font-family: inherit; }
.kerf-cfp-stage {
  position: relative; width: clamp(216px, 56cqi, 310px); height: clamp(56px, 14.4cqi, 78px); container-type: inline-size;
  font-size: clamp(16px, 4.2cqi, 22px); font-weight: 500; letter-spacing: -0.012em;
  /* where the two halves are, in hundredths of the stage's width */
  --cfp-ax: 0; --cfp-aw: 64; --cfp-bx: 36; --cfp-bw: 64; --cfp-ac: var(--foreground); --cfp-bc: var(--foreground);
  --cfp-pale: color-mix(in srgb, var(--foreground) 10%, var(--background));
}
.kerf-cfp[data-phase="ask"] .kerf-cfp-stage { --cfp-ax: -10; --cfp-aw: 41; --cfp-bx: 44; --cfp-bw: 66; --cfp-ac: var(--cfp-pale); --cfp-bc: var(--cfp-tone); }
.kerf-cfp[data-phase="done"] .kerf-cfp-stage { --cfp-ax: 30; --cfp-aw: 40; --cfp-bx: 2; --cfp-bw: 96; --cfp-ac: var(--cfp-tone); --cfp-bc: var(--cfp-tone); }
.kerf-cfp-defs { position: absolute; }
.kerf-cfp-goo { position: absolute; inset: -12px -16cqi; pointer-events: none; }
.kerf-cfp-blob {
  position: absolute; top: 12px; bottom: 12px; border-radius: 999px;
  transition: left 0.62s ${SPRING}, width 0.62s ${SPRING}, background 0.3s ease, transform 0.22s ${SPRING};
}
.kerf-cfp-a { left: calc((var(--cfp-ax) + 16) * 1cqi); width: calc(var(--cfp-aw) * 1cqi); background: var(--cfp-ac); }
.kerf-cfp-b { left: calc((var(--cfp-bx) + 16) * 1cqi); width: calc(var(--cfp-bw) * 1cqi); background: var(--cfp-bc); }
.kerf-cfp[data-press="main"] .kerf-cfp-blob { transform: scale(0.965, 0.9); }
.kerf-cfp[data-press="a"] .kerf-cfp-a, .kerf-cfp[data-press="b"] .kerf-cfp-b { transform: scale(0.94, 0.9); }

.kerf-cfp-btn {
  all: unset; box-sizing: border-box; position: absolute; top: 0; bottom: 0; display: flex; align-items: center; justify-content: center; gap: 0.5em;
  border-radius: 999px; white-space: nowrap; cursor: pointer; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none;
  transition: opacity 0.16s ease, transform 0.5s ${SPRING}, left 0.62s ${SPRING}, width 0.62s ${SPRING}, visibility 0s linear 0.16s;
}
.kerf-cfp-btn svg { width: 1.08em; height: 1.08em; flex: none; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.kerf-cfp-btn:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
.kerf-cfp-main { left: 0; width: 100%; color: var(--background); }
.kerf-cfp-pair { display: contents; }
.kerf-cfp-keep { left: calc(var(--cfp-ax) * 1cqi); width: calc(var(--cfp-aw) * 1cqi); color: var(--foreground); }
.kerf-cfp-yes { left: calc(var(--cfp-bx) * 1cqi); width: calc(var(--cfp-bw) * 1cqi); color: var(--background); overflow: hidden; }
.kerf-cfp-yes span { position: relative; }
.kerf-cfp-done { left: 0; width: 100%; color: var(--background); cursor: default; pointer-events: none; }
.kerf-cfp-main, .kerf-cfp-keep, .kerf-cfp-yes, .kerf-cfp-done { opacity: 0; visibility: hidden; transform: scale(0.8); pointer-events: none; }
.kerf-cfp[data-phase="rest"] .kerf-cfp-main, .kerf-cfp[data-phase="ask"] .kerf-cfp-keep, .kerf-cfp[data-phase="ask"] .kerf-cfp-yes, .kerf-cfp[data-phase="done"] .kerf-cfp-done {
  opacity: 1; visibility: visible; transform: none; transition-delay: 0.12s, 0.1s, 0s, 0s, 0s;
}
.kerf-cfp[data-phase="rest"] .kerf-cfp-main, .kerf-cfp[data-phase="ask"] .kerf-cfp-keep, .kerf-cfp[data-phase="ask"] .kerf-cfp-yes { pointer-events: auto; }
.kerf-cfp[data-press="main"] .kerf-cfp-main, .kerf-cfp[data-press="a"] .kerf-cfp-keep, .kerf-cfp[data-press="b"] .kerf-cfp-yes { transform: scale(0.95); transition-delay: 0s; transition-duration: 0.12s; }

/* the clock: a darker wash that drains off the red half */
.kerf-cfp-clock { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.11); transform-origin: 100% 50%; transform: scaleX(1); }
.kerf-cfp[data-phase="ask"] .kerf-cfp-clock { transform: scaleX(0); transition: transform var(--cfp-timeout) linear 0.3s; }
.kerf-cfp-tick { stroke-dasharray: 1; stroke-dashoffset: 1; animation: kerf-cfp-draw 0.34s 0.22s cubic-bezier(0.5, 0, 0.2, 1) forwards; }
@keyframes kerf-cfp-draw { to { stroke-dashoffset: 0; } }

@media (prefers-reduced-motion: reduce) {
  .kerf-cfp-blob, .kerf-cfp-btn { transition: opacity 0.12s ease, background 0.12s ease, visibility 0s; }
  .kerf-cfp-tick { animation: none; stroke-dashoffset: 0; }
  .kerf-cfp[data-phase="ask"] .kerf-cfp-clock { transition: none; transform: scaleX(1); opacity: 0; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-confirm-pop', css: CSS }

export const confirmPopStyles = tv({ base: 'kerf-cfp' })
