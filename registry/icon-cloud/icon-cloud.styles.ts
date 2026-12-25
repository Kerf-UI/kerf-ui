// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const iconCloudStyles = tv({
  slots: {
    root: 'relative mx-auto aspect-square w-full max-w-md',
    control:
      'bg-card text-muted-foreground hover:text-foreground focus-visible:outline-ring absolute top-2 right-2 inline-flex size-8 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
  },
})
