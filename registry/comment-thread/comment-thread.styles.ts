import { tv } from 'tailwind-variants'

const EASE = 'cubic-bezier(.22,1,.36,1)'

// The avatars hang on one line, cut from message to message. A blade runs down it when a message
// lands, and saws on the spot while an answer is on its way.
const CSS = `
.kerf-ct { --kerf-ct-a: var(--kerf-ct-avatar, 28px); }
/* Laid out from its end: the latest message stays in view as the thread grows, without a script. */
.kerf-ct-log {
  display: flex;
  flex-direction: column-reverse;
  max-height: var(--kerf-ct-height, 24rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
  -webkit-mask-image: linear-gradient(transparent, #000 16px);
  mask-image: linear-gradient(transparent, #000 16px);
}
.kerf-ct-log:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
.kerf-ct-item { display: grid; grid-template-rows: 1fr; }
.kerf-ct-fold { min-width: 0; min-height: 0; }
.kerf-ct-row { position: relative; display: flex; gap: 12px; padding-bottom: 20px; }
.kerf-ct-row::before, .kerf-ct-row::after {
  content: '';
  position: absolute;
  top: calc(var(--kerf-ct-a) + 6px);
  bottom: 6px;
  left: calc(var(--kerf-ct-a) / 2 - .5px);
  width: 1px;
  background: var(--border);
  transform-origin: top;
}
.kerf-ct-row::after {
  left: calc(var(--kerf-ct-a) / 2 - 1.5px);
  width: 3px;
  background: linear-gradient(var(--primary), var(--primary)) bottom / 100% 12px no-repeat;
  opacity: 0;
}
.kerf-ct-avatar {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: var(--kerf-ct-a);
  height: var(--kerf-ct-a);
  border-radius: var(--radius);
}
.kerf-ct-picture { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: inherit; object-fit: cover; }
.kerf-ct-picture[hidden] { display: none; }
/* The assistant's mark: a block with a slanted cut through it. */
.kerf-ct-mark {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(105deg, var(--foreground) 44%, var(--kerf-ct-gap, transparent) 45% 55%, var(--foreground) 56%);
}

/* A new message */
.kerf-ct-item[data-new] { animation: kerf-ct-open 420ms ${EASE}; }
.kerf-ct-item[data-new] .kerf-ct-fold { animation: kerf-ct-clip 420ms; }
.kerf-ct-item[data-new] .kerf-ct-row::before { animation: kerf-ct-draw 620ms 80ms ${EASE} backwards; }
.kerf-ct-item[data-new] .kerf-ct-row::after { animation: kerf-ct-blade 620ms 80ms ${EASE}; }
.kerf-ct-item[data-new] .kerf-ct-said { animation: kerf-ct-in 320ms ease-out backwards; }
/* An answer opens in the row that waited for it. */
.kerf-ct-said { display: grid; grid-template-rows: 1fr; }
.kerf-ct-said > * { min-width: 0; min-height: 20px; }
.kerf-ct-item[data-new][data-assistant] .kerf-ct-said { animation: kerf-ct-open 480ms ${EASE}, kerf-ct-in 320ms ease-out; }
.kerf-ct-item[data-new][data-assistant] .kerf-ct-said > * { animation: kerf-ct-clip 480ms; }
/* An answer on its way */
.kerf-ct-item[data-waiting] { --kerf-ct-gap: var(--primary); }
.kerf-ct-item[data-waiting] .kerf-ct-row::after { opacity: 1; animation: kerf-ct-saw 460ms ease-in-out infinite alternate; }

/* What a status line unfolds */
.kerf-ct-more { interpolate-size: allow-keywords; }
.kerf-ct-more > summary { list-style: none; cursor: pointer; }
.kerf-ct-more > summary::-webkit-details-marker { display: none; }
.kerf-ct-more::details-content {
  block-size: 0;
  overflow: clip;
  transition: block-size 320ms ${EASE}, content-visibility 320ms allow-discrete;
}
.kerf-ct-more[open]::details-content { block-size: auto; }
.kerf-ct-chevron { transition: rotate 260ms ${EASE}; }
.kerf-ct-more[open] .kerf-ct-chevron { rotate: 180deg; }
.kerf-ct-detail { position: relative; padding: 4px 0 0 24px; }
/* One trunk, and a branch to the first line of each. */
.kerf-ct-detail::before, .kerf-ct-detail:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 7.5px;
  top: 0;
  width: 9px;
  height: 15px;
  border: solid var(--border);
  border-width: 0 0 1px 1px;
}
.kerf-ct-detail:not(:last-child)::after { height: 100%; border-bottom: 0; }
.kerf-ct-more[open] .kerf-ct-detail { animation: kerf-ct-in 320ms ease-out backwards; animation-delay: calc(40ms + var(--i) * 50ms); }

.kerf-ct-field { field-sizing: content; }

@keyframes kerf-ct-open { from { grid-template-rows: 0fr; } }
@keyframes kerf-ct-clip { from, to { overflow: hidden; } }
@keyframes kerf-ct-draw { from { transform: scaleY(0); } }
@keyframes kerf-ct-blade { 0% { opacity: 1; transform: translateY(-100%); } 70% { opacity: 1; } 100% { opacity: 0; transform: none; } }
@keyframes kerf-ct-saw { from { transform: translateY(calc(12px - 100%)); } to { transform: none; } }
@keyframes kerf-ct-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .kerf-ct *, .kerf-ct *::before, .kerf-ct *::after, .kerf-ct-more::details-content { animation: none !important; transition: none !important; }
}
@media (forced-colors: active) {
  .kerf-ct-row::before { background: CanvasText; }
  .kerf-ct-row::after, .kerf-ct-mark { forced-color-adjust: none; }
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-comment-thread', css: CSS }

export const commentThreadStyles = tv({
  slots: {
    root: 'kerf-ct bg-card text-card-foreground border-border w-full max-w-md overflow-hidden rounded-lg border text-left text-sm leading-5',
    header: 'border-border flex min-h-12 items-center gap-2 border-b py-2 pr-2 pl-4',
    title: 'line-clamp-2 min-w-0 font-semibold wrap-anywhere',
    count: 'text-muted-foreground mr-auto shrink-0 text-xs tabular-nums',
    close:
      'text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-ring grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors focus-visible:outline-2 pointer-coarse:size-11',
    log: 'kerf-ct-log',
    list: 'px-4 pt-4',
    item: 'kerf-ct-item',
    fold: 'kerf-ct-fold',
    row: 'kerf-ct-row',
    avatar: 'kerf-ct-avatar',
    letters: 'bg-secondary text-secondary-foreground text-[10px] leading-none font-semibold',
    picture: 'kerf-ct-picture',
    mark: 'kerf-ct-mark',
    body: 'min-w-0 flex-1',
    meta: 'flex min-h-(--kerf-ct-a) items-center gap-2',
    name: 'truncate font-semibold',
    time: 'text-muted-foreground shrink-0 text-xs tabular-nums',
    said: 'kerf-ct-said',
    text: 'wrap-anywhere whitespace-pre-line',
    command:
      'bg-secondary text-secondary-foreground mr-1.5 rounded-lg px-1.5 py-0.5 font-mono text-xs',
    waiting: 'text-muted-foreground',
    more: 'kerf-ct-more mt-1.5',
    status:
      'focus-visible:outline-ring flex w-fit max-w-full items-center gap-2 rounded-lg py-1 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 pointer-coarse:py-3',
    check:
      'bg-foreground text-card grid size-4 shrink-0 place-items-center rounded-lg [&>svg]:size-3',
    statusText: 'truncate',
    chevron: 'kerf-ct-chevron text-muted-foreground size-4 shrink-0',
    details: 'text-muted-foreground pb-1',
    detail: 'kerf-ct-detail wrap-anywhere',
    failed:
      'text-muted-foreground flex flex-wrap items-center gap-x-3 pr-4 pb-4 pl-[calc(var(--kerf-ct-a)+28px)]',
    retry:
      'text-highlight focus-visible:outline-ring cursor-pointer rounded-lg font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2',
    form: 'flex items-end gap-3 px-4 pb-4',
    field:
      'kerf-ct-field border-input placeholder:text-muted-foreground focus:border-ring min-h-(--kerf-ct-a) max-h-32 min-w-0 flex-1 resize-none border-b bg-transparent py-1 text-sm leading-5 outline-none pointer-coarse:text-base',
    send: 'bg-primary text-primary-foreground focus-visible:outline-ring disabled:bg-secondary disabled:text-muted-foreground grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-[background-color,color,scale] focus-visible:outline-2 focus-visible:outline-offset-2 active:not-disabled:scale-95 disabled:cursor-default pointer-coarse:size-11',
  },
})

/** Drawn on 16 units, with square ends like the rest of Kerf. */
export const icons = {
  close: 'm4 4 8 8M12 4l-8 8',
  check: 'm3.5 8.5 3 3 6-7',
  chevron: 'm4.5 6.5 3.5 3.5 3.5-3.5',
  send: 'M8 13V3.5M3.75 7.75 8 3.5l4.25 4.25',
}
