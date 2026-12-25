// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
// `--ic-pos` (a percentage) is written by image-comparison.core.ts.
export const imageComparisonStyles = tv({
  slots: {
    root: 'group/root border-border bg-card relative isolate touch-pan-y overflow-hidden rounded-lg border select-none [--ic-pos:50%]',
    after: 'absolute inset-0',
    // The "before" layer is cut at the divider, so the "after" layer shows beyond it.
    before:
      'absolute inset-0 group-data-[dragging]/root:will-change-[clip-path] [clip-path:inset(0_calc(100%-var(--ic-pos))_0_0)]',
    handle:
      'group/handle absolute inset-y-0 left-[var(--ic-pos)] z-10 w-10 -translate-x-1/2 cursor-ew-resize outline-none',
    line: 'bg-primary ring-background/40 absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 ring-1',
    grip: 'bg-primary text-primary-foreground border-background absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 transition-transform duration-200 ease-[cubic-bezier(.3,1.5,.4,1)] group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-2 group-focus-visible/handle:outline-ring group-data-[dragging]/root:scale-[.94]',
    label:
      'bg-background/80 text-foreground border-border pointer-events-none absolute top-3 z-[5] rounded-sm border px-2 py-0.5 text-xs font-medium backdrop-blur-sm',
  },
})

export const icons = {
  left: 'm10 8-4 4 4 4',
  right: 'm14 8 4 4-4 4',
}
