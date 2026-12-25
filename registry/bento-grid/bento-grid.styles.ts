// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const bentoStyles = tv({
  slots: {
    grid: 'grid w-full auto-rows-[22rem] grid-cols-3 gap-4',
    card: [
      'group border-border bg-card relative col-span-3 flex flex-col justify-between overflow-hidden rounded-xl border [contain:layout_paint]',
      // A soft inner glow from the bottom edge, drawn with the text colour so it suits any theme.
      'shadow-[inset_0_-20px_80px_-20px_color-mix(in_srgb,var(--foreground)_8%,transparent)]',
    ],
    body: 'p-4',
    text: 'pointer-events-none z-10 flex flex-col gap-1 transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.4,1)] motion-reduce:transition-none lg:group-focus-within:-translate-y-10 lg:group-hover:-translate-y-10',
    icon: 'text-foreground/70 size-12 origin-left transition-transform duration-500 ease-[cubic-bezier(.3,1.5,.4,1)] group-focus-within:scale-75 group-hover:scale-75 motion-reduce:transition-none motion-reduce:group-focus-within:scale-100 motion-reduce:group-hover:scale-100 [&>svg]:size-full',
    title: 'text-foreground text-xl font-semibold',
    description: 'text-muted-foreground max-w-lg',
    action:
      'pointer-events-none flex w-full translate-y-0 flex-row items-center transition-[transform,opacity] duration-500 ease-[cubic-bezier(.3,1.5,.4,1)] motion-reduce:transition-none lg:absolute lg:bottom-0 lg:left-0 lg:z-10 lg:translate-y-10 lg:p-4 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100',
    link: 'group/link text-primary focus-visible:ring-ring pointer-events-auto inline-flex items-center gap-2 rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-2',
    arrow:
      'size-4 transition-transform duration-300 ease-[cubic-bezier(.3,1.5,.4,1)] group-hover/link:translate-x-0.5 group-focus-visible/link:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover/link:-translate-x-0.5 rtl:group-focus-visible/link:-translate-x-0.5',
    veil: 'bg-foreground/[0.03] pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none',
  },
})
