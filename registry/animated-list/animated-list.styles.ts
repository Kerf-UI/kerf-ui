// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Column-reverse with `justify-end` packs the items against the top, newest
// first, while the markup stays in the order the items arrive. Items the core
// has not revealed yet are `display: none`, so they take no room and no gap.
export const animatedListStyles = tv({
  base: 'flex flex-col-reverse justify-end gap-4 *:origin-top [&>:not([data-shown])]:hidden',
})
