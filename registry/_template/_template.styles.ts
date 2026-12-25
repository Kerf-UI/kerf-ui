import { tv, type VariantProps } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const templateStyles = tv({
  base: 'bg-primary text-primary-foreground inline-flex items-center rounded-md px-3 py-1.5 text-sm font-medium',
})

export type TemplateVariants = VariantProps<typeof templateStyles>
