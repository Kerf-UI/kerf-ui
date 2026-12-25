import { tv } from 'tailwind-variants'

const EASE = 'cubic-bezier(.5,0,.2,1)'

// One agent on each side of a rail, and the work is a block that travels on it: over to the other
// agent, back with the result, or stuck halfway where the rail is cut.
const CSS = `
.kerf-hnd-ends { display: grid; grid-template-columns: minmax(0, auto) minmax(56px, 1fr) minmax(0, auto); align-items: center; gap: 12px; }
.kerf-hnd-tile { display: grid; flex: none; place-items: center; width: 28px; height: 28px; overflow: hidden; border-radius: var(--radius); }
/* The agent at work: a block with a slanted cut, and the blade in it while it works. */
.kerf-hnd-mark { background: linear-gradient(105deg, var(--foreground) 44%, transparent 45% 55%, var(--foreground) 56%); }
.kerf-hnd-mark::before { content: ''; width: 3px; height: 26px; background: var(--primary); opacity: 0; transition: opacity 200ms ease; }
[data-status='active'] .kerf-hnd-mark::before { opacity: 1; animation: kerf-hnd-saw 420ms ease-in-out infinite alternate; }

.kerf-hnd-rail { position: relative; height: 28px; container-type: inline-size; }
.kerf-hnd-rail::before, .kerf-hnd-rail::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 50%;
  height: 1px;
  background: linear-gradient(90deg, var(--foreground) 60%, transparent 60%) 0 0 / 6px 1px;
  opacity: .3;
  transition: rotate 380ms ${EASE}, opacity 260ms ease;
}
.kerf-hnd-rail::before { left: 0; transform-origin: left; }
.kerf-hnd-rail::after { right: 0; transform-origin: right; }
:not([data-status='queued']) > * > .kerf-hnd-rail::before, :not([data-status='queued']) > * > .kerf-hnd-rail::after { background: var(--foreground); }
[data-status='failed'] .kerf-hnd-rail::before { rotate: 5deg; opacity: .5; }
[data-status='failed'] .kerf-hnd-rail::after { rotate: -5deg; opacity: .5; }
.kerf-hnd-block {
  position: absolute;
  z-index: 1;
  top: 7px;
  left: 0;
  width: 14px;
  height: 14px;
  border-radius: var(--radius);
  background: var(--foreground);
  box-shadow: 0 0 0 4px var(--card);
  transition: transform 760ms ${EASE}, background-color 260ms ease;
}
[data-status='active'] .kerf-hnd-block { transform: translateX(calc(100cqw - 14px)); }
[data-status='failed'] .kerf-hnd-block { background: var(--highlight); transform: translateX(calc(50cqw - 7px)) translateY(4px) rotate(24deg); }

/* The answer opens once the block is back. */
.kerf-hnd-result { display: grid; grid-template-rows: 0fr; opacity: 0; }
.kerf-hnd-result[data-open] { grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows 420ms 420ms cubic-bezier(.22,1,.36,1), opacity 300ms 480ms ease; }
.kerf-hnd-result > * { min-height: 0; overflow: hidden; }

@keyframes kerf-hnd-saw { from { transform: rotate(15deg) translateY(-7px); } to { transform: rotate(15deg) translateY(7px); } }
@media (prefers-reduced-motion: reduce) {
  .kerf-hnd *, .kerf-hnd *::before, .kerf-hnd *::after { animation: none !important; transition: none !important; }
  .kerf-hnd-mark::before { transform: rotate(15deg); }
}
@media (forced-colors: active) { .kerf-hnd-block, .kerf-hnd-mark, .kerf-hnd-rail::before, .kerf-hnd-rail::after { forced-color-adjust: none; } }
`

/** Rendered by the component itself: it needs no JavaScript in the browser. */
export const stylesheet = { id: 'kerf-handoff', css: CSS }

export const handoffStyles = tv({
  slots: {
    root: 'kerf-hnd bg-card text-card-foreground border-border w-full max-w-md rounded-lg border p-4 text-left text-sm leading-5',
    ends: 'kerf-hnd-ends',
    agent: 'flex min-w-0 items-center gap-2',
    tile: 'kerf-hnd-tile bg-secondary text-secondary-foreground text-[10px] leading-none font-semibold',
    mark: 'kerf-hnd-tile kerf-hnd-mark',
    name: 'truncate font-semibold',
    rail: 'kerf-hnd-rail',
    block: 'kerf-hnd-block',
    task: 'mt-4 text-pretty wrap-anywhere',
    result: 'kerf-hnd-result',
    resultText: 'border-border mt-3 border-t pt-3 text-pretty wrap-anywhere',
    footer: 'mt-3 flex min-h-5 items-center justify-between gap-4',
    status: 'text-muted-foreground text-xs font-medium',
    open: 'text-highlight focus-visible:outline-ring min-w-0 cursor-pointer truncate rounded-lg font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2',
  },
  variants: {
    failed: { true: { status: 'text-highlight' } },
  },
})

export type HandoffStatus = 'queued' | 'active' | 'returned' | 'failed'

export const statusWords: Record<HandoffStatus, string> = {
  queued: 'Queued',
  active: 'Working',
  returned: 'Returned',
  failed: 'Failed',
}

/** The first letter of the first two words that have one. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .flatMap((word) => word.match(/[\p{L}\p{N}]/u) ?? [])
    .slice(0, 2)
    .join('')
    .toUpperCase()
