// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-comic-pop {
  from { opacity: 0; scale: 0.8; rotate: -2deg; }
  to { opacity: 1; scale: 1; rotate: 0deg; }
}`

/** Rendered by the component itself, so the effect works without client JavaScript. */
export const stylesheet = { id: 'kerf-comic-text', css: KEYFRAMES }

export const comicTextStyles = tv({
  base: [
    // A comic sticker: halftone dots clipped to the letters, a thick outline, a hard shadow.
    'text-center font-black uppercase select-none',
    "font-[Bangers,var(--font-sans),Impact,'Arial_Black',sans-serif]",
    '-skew-x-10 [-webkit-text-fill-color:transparent] [-webkit-text-stroke:0.035em_var(--kerf-outline)]',
    'bg-(--kerf-fill) bg-[radial-gradient(circle_at_2px_2px,var(--kerf-dots)_1.4px,transparent_0)] bg-size-[8px_8px] bg-clip-text',
    '[filter:drop-shadow(0.045em_0.045em_0_var(--kerf-outline))_drop-shadow(0.025em_0.025em_0_var(--kerf-dots))]',
    'animate-[kerf-comic-pop_0.6s_cubic-bezier(0.3,1.5,0.4,1)_both] motion-reduce:animate-none',
  ],
})
