import { tv } from 'tailwind-variants'

const EASE = 'cubic-bezier(.22,1,.36,1)'

const CSS = `
/* The versions sit on a ruler, and a red blade marks the one on show. */
.kerf-af-scale {
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(72px, 1fr);
  min-width: 100%;
  width: max-content;
  height: 46px;
  background: linear-gradient(90deg, var(--border) 1px, transparent 1px) 0 100% / calc(100% / var(--n) / 8) 6px repeat-x;
}
.kerf-af-version { position: relative; display: flex; justify-content: center; padding-top: 8px; cursor: pointer; }
.kerf-af-version::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 1px;
  height: 12px;
  background: color-mix(in oklab, currentColor 60%, transparent);
}
.kerf-af-version:has(:focus-visible) { outline: 2px solid var(--ring); outline-offset: -2px; border-radius: var(--radius); }
.kerf-af-blade {
  position: absolute;
  bottom: 0;
  left: 0;
  width: calc(100% / var(--n));
  height: 16px;
  pointer-events: none;
  translate: calc(var(--i) * 100%) 0;
  transition: translate 460ms ${EASE};
}
.kerf-af-blade::after { content: ''; position: absolute; left: calc(50% - 1px); width: 3px; height: 100%; background: var(--primary); }

/* How much came in and how much went out, on either side of a slanted cut. */
.kerf-af-share {
  width: 36px;
  height: 6px;
  background: linear-gradient(115deg, var(--foreground) calc(var(--p) - 3%), transparent calc(var(--p) - 2%) calc(var(--p) + 2%), var(--highlight) calc(var(--p) + 3%));
  transition: opacity 160ms ease;
}

.kerf-af-body { position: relative; max-height: var(--kerf-af-height, 22rem); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--border) transparent; counter-reset: kerf-af; }
.kerf-af-body:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
.kerf-af-line { display: grid; grid-template-rows: 1fr; transition: grid-template-rows 380ms ${EASE}, opacity 220ms ease, visibility 380ms; }
.kerf-af-line:not([data-state]) { grid-template-rows: 0fr; opacity: 0; visibility: hidden; }
.kerf-af-line[data-state='kept'], .kerf-af-line[data-state='added'] { counter-increment: kerf-af; }
/* Lines written while the file is on show open too. */
@starting-style { [data-settled] .kerf-af-line { grid-template-rows: 0fr; opacity: 0; } }
.kerf-af-fold { min-height: 0; overflow: hidden; }
.kerf-af-row { position: relative; display: flex; min-height: 22px; padding: 1px 16px 1px 0; transition: background-color 260ms ease, color 260ms ease; }
.kerf-af-row::before {
  content: '';
  flex: none;
  width: 48px;
  padding-right: 20px;
  text-align: right;
  color: color-mix(in oklab, var(--muted-foreground) 75%, transparent);
  font-variant-numeric: tabular-nums;
}
.kerf-af-body:not([data-prose]) [data-state='kept'] .kerf-af-row::before,
.kerf-af-body:not([data-prose]) [data-state='added'] .kerf-af-row::before { content: counter(kerf-af); }
.kerf-af-body[data-prose] .kerf-af-row::before { width: 28px; padding: 0; }
.kerf-af-row::after { position: absolute; left: 34px; }
.kerf-af-body[data-prose] .kerf-af-row::after { left: 11px; }
[data-state='added'] .kerf-af-row { background: color-mix(in oklab, var(--foreground) 7%, transparent); }
[data-state='added'] .kerf-af-row::after { content: '+'; content: '+' / ''; font-weight: 700; }
[data-state='removed'] .kerf-af-row { color: var(--muted-foreground); background: color-mix(in oklab, var(--highlight) 7%, transparent); }
[data-state='removed'] .kerf-af-row::after { content: '−'; content: '−' / ''; color: var(--highlight); font-weight: 700; }
/* The blade goes through the lines that leave. */
.kerf-af-text { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
/* What wraps goes on a little further in. */
.kerf-af-body:not([data-prose]) .kerf-af-text { padding-left: 4ch; text-indent: -4ch; }
[data-kind='item'] .kerf-af-text { padding-left: .8em; text-indent: -.8em; }
.kerf-af-text > span {
  background: linear-gradient(var(--highlight), var(--highlight)) 0 55% / 0 1px no-repeat;
  transition: background-size 420ms 60ms ${EASE};
}
[data-state='removed'] .kerf-af-text > span { background-size: 100% 1px; }
.kerf-af-note { user-select: none; -webkit-user-select: none; }
[data-kind='heading'] .kerf-af-text { font-weight: 700; font-size: 1.15em; }
[data-kind='quote'] .kerf-af-text { font-style: italic; }
[data-kind='quote'] .kerf-af-text, [data-kind='dim'] .kerf-af-text { color: var(--muted-foreground); }
[data-kind='code'] .kerf-af-text, .kerf-af-text code { font-family: var(--font-mono); font-size: .92em; }
.kerf-af-text code { padding: 1px 4px; background: color-mix(in oklab, var(--foreground) 8%, transparent); }

/* Pictures: the next one is uncovered along a slanted cut. */
.kerf-af-pictures { display: grid; }
.kerf-af-picture {
  grid-area: 1 / 1;
  display: grid;
  place-items: center;
  padding: 16px;
  background: var(--card);
  clip-path: polygon(0 0, 0 0, -14% 100%, -14% 100%);
  visibility: hidden;
  transition: clip-path 0s 620ms, visibility 0s 620ms;
}
.kerf-af-picture[data-on] { z-index: 1; clip-path: polygon(0 0, 114% 0, 100% 100%, -14% 100%); visibility: visible; transition: clip-path 600ms ${EASE}; }
@media (prefers-reduced-motion: reduce) {
  .kerf-af-blade, .kerf-af-line, .kerf-af-row, .kerf-af-text > span, .kerf-af-picture, .kerf-af-picture[data-on] { transition: none; }
}
@media (forced-colors: active) { .kerf-af-blade::after { background: Highlight; } }
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-artifact', css: CSS }

export const artifactStyles = tv({
  slots: {
    root: 'bg-card text-card-foreground border-border w-full max-w-xl overflow-hidden rounded-lg border text-left text-sm leading-5',
    header: 'flex min-h-14 items-center gap-3 py-2 pr-2 pl-4',
    tile: 'bg-foreground text-card grid h-7 min-w-7 shrink-0 place-items-center rounded-lg px-1.5 font-mono text-xs leading-none font-medium',
    name: 'min-w-0 truncate font-semibold',
    meta: 'text-muted-foreground mr-auto shrink-0 text-xs max-sm:sr-only',
    action:
      'text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-ring grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 pointer-coarse:size-11',
    ruler: 'border-border m-0 min-w-0 overflow-x-auto border-0 border-y p-0 [scrollbar-width:none]',
    scale: 'kerf-af-scale',
    version:
      'kerf-af-version text-muted-foreground hover:text-foreground data-on:text-foreground text-xs leading-4 font-medium whitespace-nowrap transition-colors data-on:font-bold',
    blade: 'kerf-af-blade',
    notes: 'border-border flex min-h-12 items-center gap-4 border-b py-2 pr-2 pl-4',
    note: 'min-w-0 flex-1',
    by: 'text-muted-foreground text-xs',
    changes:
      'hover:bg-secondary focus-visible:outline-ring flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-2 text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 aria-pressed:bg-secondary pointer-coarse:h-11',
    cut: 'text-highlight',
    share: 'kerf-af-share',
    body: 'kerf-af-body py-3',
    line: 'kerf-af-line',
    fold: 'kerf-af-fold',
    row: 'kerf-af-row',
    text: 'kerf-af-text',
    noteFor: 'kerf-af-note sr-only',
    pictures: 'kerf-af-pictures',
    picture: 'kerf-af-picture',
    image: 'max-h-80 max-w-full rounded-lg object-contain',
    empty: 'text-muted-foreground grid min-h-32 place-items-center px-4',
  },
  variants: {
    prose: { false: { body: 'font-mono text-[13px]' }, true: { body: 'leading-6' } },
  },
})

/** Drawn on 16 units, with square ends like the rest of Kerf. */
export const icons = {
  copy: 'M5.5 5.5V2.5h8v8h-3M2.5 5.5h8v8h-8Z',
  check: 'm3.5 8.5 3 3 6-7',
  download: 'M8 2.5v8M4.5 7 8 10.5 11.5 7M2.5 13.5h11',
}
