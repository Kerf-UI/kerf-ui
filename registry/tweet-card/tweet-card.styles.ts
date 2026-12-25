// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const tweetCardStyles = tv({
  slots: {
    root: 'bg-card text-card-foreground relative flex w-full max-w-lg flex-col gap-3 rounded-lg border p-5 [contain:content]',
    header: 'flex items-start justify-between gap-3',
    author: 'flex min-w-0 items-center gap-3',
    avatar:
      'bg-muted text-muted-foreground flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border text-sm font-medium',
    name: 'text-foreground flex items-center gap-1 truncate font-medium',
    handle: 'text-muted-foreground truncate font-mono text-xs',
    verified: 'text-foreground size-4 shrink-0',
    logo: 'text-muted-foreground hover:text-foreground focus-visible:outline-ring rounded-sm p-0.5 transition-[color,transform] duration-200 ease-[cubic-bezier(.3,1.5,.4,1)] hover:scale-110 focus-visible:outline-2 active:scale-[.94] motion-reduce:transition-none',
    body: 'text-[15px] leading-relaxed wrap-break-word whitespace-pre-wrap',
    // Links are the action, so they carry the red; mentions and tags only get weight.
    accent: 'text-primary underline decoration-primary/40 underline-offset-2',
    tag: 'text-foreground font-medium',
    media: 'grid gap-1.5 overflow-hidden rounded-lg border',
    image: 'bg-muted size-full object-cover',
    preview:
      'hover:bg-muted/60 focus-visible:outline-ring flex flex-col overflow-hidden rounded-lg border transition-[background-color,transform] duration-200 ease-[cubic-bezier(.3,1.5,.4,1)] focus-visible:outline-2 active:scale-[.985] motion-reduce:transition-none',
    previewImage: 'bg-muted aspect-[1.91/1] w-full border-b object-cover',
    previewText: 'flex flex-col gap-0.5 p-3',
    previewDomain: 'text-muted-foreground text-xs',
    previewTitle: 'text-foreground truncate text-sm font-medium',
    previewDescription: 'text-muted-foreground line-clamp-2 text-sm',
    date: 'text-muted-foreground font-mono text-xs',
  },
  variants: {
    count: {
      1: { media: 'grid-cols-1', image: 'aspect-video' },
      2: { media: 'grid-cols-2', image: 'aspect-[4/3]' },
      3: { media: 'grid-cols-2', image: 'aspect-[4/3]' },
      4: { media: 'grid-cols-2', image: 'aspect-[4/3]' },
    },
    first: { true: {}, false: {} },
  },
  compoundVariants: [{ count: 3, first: true, class: { image: 'col-span-2 aspect-video' } }],
})
