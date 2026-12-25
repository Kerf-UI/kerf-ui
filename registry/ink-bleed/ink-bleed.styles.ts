import { tv } from 'tailwind-variants'

export const inkBleedStyles = tv({
  slots: {
    root: 'focus-visible:outline-ring relative overflow-hidden focus-visible:-outline-offset-4 focus-visible:outline-2',
    content: 'relative size-full',
  },
})
