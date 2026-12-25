import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.

/** The way in and out: the panel opens along a slanted cut, and the page behind dims. */
const CSS = `
.kerf-cp {
  --kerf-cp-open: polygon(-20% -20%, 120% -20%, 120% 120%, -20% 120%);
  --kerf-cp-shut: polygon(62% -20%, 62% -20%, 38% 120%, 38% 120%);
  opacity: 0;
  transition: opacity 140ms ease-out, overlay 140ms allow-discrete, display 140ms allow-discrete;
}
.kerf-cp[open] { opacity: 1; }
.kerf-cp-panel { clip-path: var(--kerf-cp-open); transition: clip-path 420ms cubic-bezier(.22,1,.36,1); }
.kerf-cp::backdrop {
  background: color-mix(in srgb, #100c0c 62%, transparent);
  opacity: 0;
  transition: opacity 200ms ease-out, overlay 200ms allow-discrete, display 200ms allow-discrete;
}
.kerf-cp[open]::backdrop { opacity: 1; }
@starting-style {
  .kerf-cp[open] { opacity: 0; }
  .kerf-cp[open] .kerf-cp-panel { clip-path: var(--kerf-cp-shut); }
  .kerf-cp[open]::backdrop { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kerf-cp, .kerf-cp-panel, .kerf-cp::backdrop { transition: none; }
}`

/** Rendered by the component itself, so the first opening is already dressed. */
export const stylesheet = { id: 'kerf-cp', css: CSS }

export const commandPaletteStyles = tv({
  slots: {
    dialog:
      'kerf-cp text-foreground m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 pt-[12vh] outline-none',
    panel:
      'kerf-cp-panel bg-popover text-popover-foreground border-border mx-auto flex max-h-[min(34rem,72dvh)] w-full max-w-xl flex-col overflow-hidden rounded-lg border shadow-[0_24px_60px_-20px_rgb(0_0_0/.45)]',
    search: 'border-border flex items-center gap-3 border-b px-4',
    icon: 'text-muted-foreground size-5 shrink-0',
    input:
      'placeholder:text-muted-foreground caret-primary h-14 min-w-0 flex-1 bg-transparent text-lg outline-none',
    key: 'border-border text-muted-foreground cursor-pointer rounded-sm border px-1.5 py-0.5 font-mono text-xs',
    list: 'relative flex-1 overflow-y-auto overscroll-contain px-2 py-2',
    dot: 'bg-primary pointer-events-none absolute top-0 left-4 -mt-[3px] size-1.5 rounded-full',
    group: 'text-muted-foreground px-3 pt-4 pb-1.5 text-sm first-of-type:pt-2',
    option:
      'group/option text-foreground aria-selected:bg-muted flex cursor-pointer items-baseline justify-between gap-4 rounded-md px-3 py-2 outline-none',
    label:
      'truncate transition-[translate] duration-300 ease-[cubic-bezier(.3,1.4,.4,1)] group-aria-selected/option:translate-x-3.5',
    meta: 'text-muted-foreground shrink-0 text-sm',
    empty: 'text-muted-foreground px-5 py-8 text-center',
  },
})

export const searchIcon = 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 4 4'
