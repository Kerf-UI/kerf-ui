import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
// `--sc-pos` (a percentage) is written by saw-cut.core.ts, `--sc-angle` by the component. The root
// is a size container, so the lean of the cut follows its height in CSS alone.
export const sawCutStyles = tv({
  slots: {
    root: 'group/cut bg-background relative isolate overflow-hidden [container-type:size]',
    before:
      'absolute inset-0 [--sc-lean:calc(tan(var(--sc-angle))*50cqh)] [clip-path:polygon(0_0,calc(var(--sc-pos)+var(--sc-lean))_0,calc(var(--sc-pos)-var(--sc-lean))_100%,0_100%)]',
    after:
      'absolute inset-0 [--sc-lean:calc(tan(var(--sc-angle))*50cqh)] [clip-path:polygon(calc(var(--sc-pos)+var(--sc-lean))_0,100%_0,100%_100%,calc(var(--sc-pos)-var(--sc-lean))_100%)]',
    handle:
      'group/handle absolute inset-y-0 left-[var(--sc-pos)] z-10 w-10 -translate-x-1/2 cursor-ew-resize touch-none outline-none [transform:skewX(calc(var(--sc-angle)*-1))]',
    blade: 'bg-primary absolute inset-y-0 left-1/2 w-[var(--sc-gap)] -translate-x-1/2',
    grip: 'bg-primary text-primary-foreground group-focus-visible/handle:outline-ring absolute top-[var(--sc-grip)] left-1/2 grid h-14 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[2px] transition-[scale] duration-300 ease-[cubic-bezier(.3,1.5,.4,1)] group-hover/handle:scale-110 group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-4 group-data-[dragging]/cut:scale-95',
    arrows: 'size-6 [transform:skewX(var(--sc-angle))]',
  },
})

export const arrows = 'm9 8-4 4 4 4m6-8 4 4-4 4'
