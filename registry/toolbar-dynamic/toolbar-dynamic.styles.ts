// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

export const toolbarDynamicStyles = tv({
  slots: {
    root: 'relative inline-flex max-w-full',
    // overflow-hidden and the grid keep both rows in one cell, so the width can animate between them.
    surface:
      'border-border bg-card text-card-foreground grid max-w-full overflow-hidden rounded-xl border p-1',
    idle: 'col-start-1 row-start-1 flex items-center gap-1',
    panel: 'col-start-1 row-start-1 flex min-w-0 items-center gap-1',
    back: '',
    button:
      'text-muted-foreground hover:bg-accent hover:text-foreground inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg outline-none transition-[color,background-color,transform] duration-300 ease-[cubic-bezier(.3,1.5,.4,1)] focus-visible:ring-2 focus-visible:ring-ring active:scale-[.94] motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-50',
    input:
      'border-border text-foreground placeholder:text-muted-foreground bg-background focus-visible:border-primary h-9 min-w-0 flex-1 rounded-lg border px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring',
  },
})

/** The classes of a round icon button and of a text field, for the content you pass in. */
export const toolbarClasses = {
  button: toolbarDynamicStyles().button(),
  input: toolbarDynamicStyles().input(),
}
