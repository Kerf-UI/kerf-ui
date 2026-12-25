import { tv, type VariantProps } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
// The two canvases are added by the core, under the content.
export const cellWakeStyles = tv({
  slots: {
    base: 'relative size-full overflow-hidden',
    content: 'relative z-10 size-full',
  },
})

export type CellWakeVariants = VariantProps<typeof cellWakeStyles>
