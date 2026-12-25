import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only: the ink is the
// foreground colour, read from the element.
export const asciiSpringImageStyles = tv({
  base: 'text-foreground relative w-full touch-pan-y overflow-x-clip',
})
