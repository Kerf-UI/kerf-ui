// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const pixelImageStyles = tv({
  slots: {
    // why: one grey filter on the box (not one per piece), eased only once the reveal has started.
    root: [
      'relative aspect-square w-72 max-w-full overflow-hidden rounded-xl select-none md:w-96',
      '[filter:grayscale(var(--pixel-gray,0))] [&[data-revealed]]:[transition:filter_var(--pixel-fade,0ms)_cubic-bezier(.4,0,.2,1)]',
      // the reveal is one attribute: pieces settle with a Kerf spring, then drop their layers.
      '[&[data-revealed]>div]:scale-100 [&[data-revealed]>div]:opacity-100',
      '[&[data-done]>div]:will-change-auto',
    ].join(' '),
    // why: the pieces are plain divs the core adds, so their styles are written here as classes. They start
    // slightly small, so the cuts between them show for a moment, like a saw kerf, and close as they land.
    piece: [
      'absolute scale-[.94] opacity-0 [background-repeat:no-repeat] will-change-[opacity,transform]',
      '[transition-property:opacity,transform] [transition-timing-function:ease-out,cubic-bezier(.3,1.5,.4,1)]',
      'motion-reduce:scale-100 motion-reduce:transition-none',
    ].join(' '),
  },
})

/** Cells of the grid, written `<columns>x<rows>`, between 1 and 16 each. */
export function parseGrid(grid: string): { cols: number; rows: number } {
  const match = /^(\d+)x(\d+)$/.exec(grid.trim())
  const clamp = (n: number) => Math.min(16, Math.max(1, n))
  return match ? { cols: clamp(+match[1]!), rows: clamp(+match[2]!) } : { cols: 6, rows: 4 }
}
