// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv, type VariantProps } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100% - var(--gap))); }
}
@keyframes kerf-marquee-vertical {
  from { transform: translateY(0); }
  to { transform: translateY(calc(-100% - var(--gap))); }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so the marquee also runs without client JavaScript.
 */
export const stylesheet = { id: 'kerf-marquee', css: KEYFRAMES }

// `group/marquee` is named so a marquee inside a hoverable card (a bento card, say)
// is not paused by hovering the card.
export const marqueeStyles = tv({
  slots: {
    root: 'group/marquee flex gap-(--gap) overflow-hidden p-2 [--duration:40s] [--gap:1rem] [contain:layout_paint] motion-reduce:overflow-auto',
    // Copies after the first are only there to fill the loop: with reduced motion
    // nothing moves, so they go away and the first copy can be scrolled by hand.
    track:
      'flex shrink-0 justify-around gap-(--gap) will-change-transform motion-reduce:animate-none motion-reduce:will-change-auto motion-reduce:not-first:hidden',
  },
  variants: {
    vertical: {
      false: {
        root: 'flex-row',
        track: 'animate-[kerf-marquee_var(--duration)_linear_infinite] flex-row',
      },
      true: {
        root: 'flex-col',
        track: 'animate-[kerf-marquee-vertical_var(--duration)_linear_infinite] flex-col',
      },
    },
    reverse: { true: { track: '[animation-direction:reverse]' } },
    pauseOnHover: {
      true: {
        track:
          'group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused]',
      },
    },
    fade: { true: {} },
  },
  compoundVariants: [
    {
      vertical: false,
      fade: true,
      class: {
        root: 'mask-[linear-gradient(to_right,transparent,white_12%,white_88%,transparent)]',
      },
    },
    {
      vertical: true,
      fade: true,
      class: {
        root: 'mask-[linear-gradient(to_bottom,transparent,white_12%,white_88%,transparent)]',
      },
    },
  ],
  defaultVariants: { vertical: false, reverse: false, pauseOnHover: false, fade: false },
})

export type MarqueeVariants = VariantProps<typeof marqueeStyles>
