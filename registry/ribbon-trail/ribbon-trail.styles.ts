import { tv, type VariantProps } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const ribbonTrailStyles = tv({
  slots: {
    base: 'relative h-full w-full overflow-hidden',
    // The canvas lives here, under the content, and receives the pointer.
    stage: 'absolute inset-0',
    content: 'pointer-events-none relative h-full',
  },
})

export type RibbonTrailVariants = VariantProps<typeof ribbonTrailStyles>
