// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv, type VariantProps } from 'tailwind-variants'

// `--dock-base` is the resting size of an icon. `--dock-size` is what the core
// animates, per icon, while the pointer is near; it falls back to the base size.
export const dockStyles = tv({
  slots: {
    root: 'border-border bg-card/70 mx-auto flex h-[calc(var(--dock-base)+1rem+2px)] w-max justify-center gap-2 rounded-2xl border p-2 backdrop-blur-md',
    icon: [
      'group bg-muted text-muted-foreground hover:text-foreground relative flex aspect-square size-(--dock-size) shrink-0 cursor-pointer items-center justify-center rounded-full p-[max(6px,calc(var(--dock-base)*0.2))] transition-[color,background-color,translate] duration-300 ease-[cubic-bezier(.3,1.5,.4,1)] active:translate-y-px',
      // Kerf's touch: a small red dot under the icon the pointer or focus is on, the one thing that is "active".
      'after:bg-primary after:pointer-events-none after:absolute after:-bottom-1.5 after:left-1/2 after:size-[3px] after:-translate-x-1/2 after:scale-0 after:rounded-full after:transition-transform after:duration-300 after:ease-[cubic-bezier(.3,1.5,.4,1)] hover:after:scale-100 focus-visible:after:scale-100 motion-reduce:after:transition-none',
      'focus-visible:ring-ring ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    ],
    glyph: 'flex size-full items-center justify-center *:size-full',
    label:
      'bg-popover text-popover-foreground border-border pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 translate-y-1 scale-90 rounded-md border px-2 py-1 font-mono text-xs font-medium whitespace-nowrap opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(.3,1.5,.4,1)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transition-none',
  },
  variants: {
    direction: {
      top: { root: 'items-start' },
      middle: { root: 'items-center' },
      bottom: { root: 'items-end' },
    },
    flat: { true: { icon: 'hover:bg-accent hover:text-accent-foreground' } },
  },
  defaultVariants: { direction: 'middle', flat: false },
})

export type DockVariants = VariantProps<typeof dockStyles>
