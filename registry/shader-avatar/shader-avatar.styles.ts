import { tv, type VariantProps } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const shaderAvatarStyles = tv({
  slots: {
    root: 'inline-flex flex-col items-center gap-3.5 overflow-x-clip font-sans antialiased',
    // The orb is the shader's root: clipped round, with the canvas behind the initials. It grows on Kerf's overshoot spring.
    orb: 'relative flex-none overflow-hidden rounded-full transition-transform duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] hover:scale-[1.06] motion-reduce:transition-none',
    // Sits on the orb's own colours, not on the page, so it stays light in both themes.
    initials:
      'pointer-events-none absolute inset-0 grid place-items-center font-medium tracking-wider text-[rgb(255_255_255/0.94)] [text-shadow:0_1px_12px_rgb(0_0_0/0.18)]',
    name: 'text-foreground text-center text-[15px] leading-tight',
    role: 'text-muted-foreground mt-1.5 block text-center text-xs',
  },
})

export type ShaderAvatarVariants = VariantProps<typeof shaderAvatarStyles>
