// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
// Everything is sized in cqw (1% of the window's width), so the whole window
// scales with its width, as the original SVG did.

export const RATIO = '1203 / 753'

/** 24 x 24 stroke icons, as lists of path data. */
export const icons = {
  sidebar: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z', 'M9 3v18'],
  back: ['m15 18-6-6 6-6'],
  forward: ['m9 18 6-6-6-6'],
  lock: [
    'M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z',
    'M8 11V8a4 4 0 0 1 8 0v3',
  ],
  reload: ['M20 12a8 8 0 1 1-2.6-5.9L20 8.5', 'M20 3.5v5h-5'],
  share: [
    'M12 3v12',
    'm8 7 4-4 4 4',
    'M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1',
  ],
  plus: ['M12 5v14', 'M5 12h14'],
  tabs: [
    'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z',
    'M4 16V5a2 2 0 0 1 2-2h11',
  ],
} as const

export type IconName = keyof typeof icons

export const safariStyles = tv({
  slots: {
    root: 'relative inline-block w-full align-middle leading-none [container-type:inline-size]',
    window:
      'absolute inset-0 flex flex-col overflow-hidden [contain:paint] rounded-[1cqw] border border-border bg-card text-muted-foreground',
    toolbar:
      'grid h-[4.32cqw] shrink-0 grid-cols-[1fr_55.4cqw_1fr] items-center border-b border-border bg-card px-[1.6cqw]',
    group: 'flex items-center gap-[1.5cqw]',
    groupEnd: 'flex items-center justify-end gap-[2.2cqw]',
    dots: 'mr-[0.5cqw] flex gap-[0.7cqw]',
    dot: 'size-[1cqw] rounded-full bg-border first:bg-primary',
    icon: 'size-[1.7cqw] shrink-0 stroke-current',
    pill: 'flex h-[2.5cqw] items-center justify-center gap-[0.6cqw] rounded-[0.7cqw] bg-muted px-[1cqw] text-[1.25cqw] whitespace-nowrap',
    url: 'truncate',
    pillIcon: 'size-[1.4cqw] shrink-0 stroke-current',
    pillReload: 'ml-auto size-[1.4cqw] shrink-0 stroke-current',
    screen:
      'relative min-h-0 flex-1 overflow-hidden bg-background text-foreground [container-type:inline-size]',
    media: 'block size-full object-cover object-top',
  },
})
