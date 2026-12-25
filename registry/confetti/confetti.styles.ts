// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const confettiButtonStyles = tv({
  base: 'bg-primary text-primary-foreground hover:bg-primary/90 outline-ring inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap transition-[background-color,scale] duration-[480ms] ease-[cubic-bezier(.3,1.5,.4,1)] outline-offset-2 select-none focus-visible:outline-2 active:scale-[0.94] active:duration-[90ms] active:ease-out',
})
