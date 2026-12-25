import { tv } from 'tailwind-variants'

const EASE = 'cubic-bezier(.22,1,.36,1)'

const CSS = `
/* How far the check has come: a line that is cut, with the blade at its end. */
.kerf-sto-progress { position: relative; height: 1px; background: var(--border); }
.kerf-sto-progress::before, .kerf-sto-progress::after { content: ''; position: absolute; transition: 420ms ${EASE}; }
.kerf-sto-progress::before { inset: 0; background: var(--foreground); transform: scaleX(var(--p)); transform-origin: left; transition-property: transform, opacity; }
.kerf-sto-progress::after { top: -4px; left: calc(var(--p) * 100% - 1px); width: 3px; height: 9px; background: var(--primary); transition-property: left, opacity; }
[data-state='valid'] .kerf-sto-progress::after, [data-state='invalid'] .kerf-sto-progress::after, [data-state='empty'] .kerf-sto-progress::after { opacity: 0; }
[data-state='valid'] .kerf-sto-progress::before, [data-state='invalid'] .kerf-sto-progress::before { opacity: 0; transition-delay: 0s, 300ms; }

.kerf-sto-field { transition: background-color 260ms ease; }
.kerf-sto-field[data-status='invalid'] { background: color-mix(in oklab, var(--highlight) 7%, transparent); }
.kerf-sto-field[data-status='pending'] .kerf-sto-value { opacity: .5; }
.kerf-sto-value { transition: opacity 260ms ease; }
.kerf-sto-value > span { animation: kerf-sto-in 260ms ease-out; }
.kerf-sto-field[data-status='invalid'] .kerf-sto-value { text-decoration: underline wavy 1px var(--highlight); text-underline-offset: 4px; }

/* The mark in the margin: a dot that waits, a blade that saws, then a tick or a cross. */
.kerf-sto-mark { position: relative; display: grid; flex: none; place-items: center; width: 16px; height: 22px; }
.kerf-sto-mark::before { content: ''; width: 3px; height: 3px; background: var(--muted-foreground); }
.kerf-sto-field:not([data-status='pending']) .kerf-sto-mark::before { display: none; }
.kerf-sto-field[data-current] .kerf-sto-mark::before { height: 11px; background: var(--primary); animation: kerf-sto-saw 380ms ease-in-out infinite alternate; }
.kerf-sto-mark path { stroke-dasharray: 1; animation: kerf-sto-draw 340ms ${EASE} backwards; }

.kerf-sto-issue { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows 320ms ${EASE}, opacity 220ms ease; }
.kerf-sto-issue > * { min-height: 0; overflow: hidden; }
.kerf-sto-field[data-status='invalid'] .kerf-sto-issue { grid-template-rows: 1fr; opacity: 1; }

@keyframes kerf-sto-saw { from { transform: translateY(-4px); } to { transform: translateY(4px); } }
@keyframes kerf-sto-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes kerf-sto-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .kerf-sto *, .kerf-sto *::before, .kerf-sto *::after { animation: none !important; transition: none !important; }
}
@media (forced-colors: active) { .kerf-sto-mark::before, .kerf-sto-progress::after { background: Highlight; } }
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-structured-output', css: CSS }

export const structuredOutputStyles = tv({
  slots: {
    root: 'kerf-sto bg-card text-card-foreground border-border w-full max-w-md overflow-hidden rounded-lg border text-left text-sm leading-5',
    header: 'flex min-h-12 items-center gap-1 py-2 pr-2 pl-4',
    title: 'mr-auto min-w-0 truncate font-semibold',
    status:
      'text-muted-foreground data-[state=invalid]:text-highlight data-[state=valid]:text-foreground shrink-0 px-2 text-xs font-medium tabular-nums',
    action:
      'text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-ring grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors focus-visible:outline-2 pointer-coarse:size-11',
    progress: 'kerf-sto-progress',
    body: 'py-3 font-mono text-[13px] leading-[22px]',
    brace: 'text-muted-foreground px-4',
    field: 'kerf-sto-field flex gap-2 px-4',
    mark: 'kerf-sto-mark',
    content: 'min-w-0 flex-1',
    line: 'wrap-anywhere',
    name: 'inline',
    lead: 'text-muted-foreground',
    value: 'kerf-sto-value inline',
    issue: 'kerf-sto-issue',
    issueText: 'text-highlight pb-1 font-sans text-sm leading-5',
    empty: 'text-muted-foreground px-4 py-4',
  },
})

export const tokenClass = {
  mark: 'text-muted-foreground',
  key: 'text-muted-foreground',
  missing: 'text-muted-foreground italic',
}

/** Drawn on 16 units, with square ends like the rest of Kerf. */
export const icons = {
  copy: 'M5.5 5.5V2.5h8v8h-3M2.5 5.5h8v8h-8Z',
  valid: 'm3.5 8.5 3 3 6-7',
  invalid: 'm4 4 8 8M12 4l-8 8',
  retry: 'M13 3v3.5H9.5M12.8 6.5A5.25 5.25 0 1 0 13.2 9',
}
