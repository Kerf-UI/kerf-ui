import { tv } from 'tailwind-variants'

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const ditherLensStyles = tv({
  slots: {
    root: 'group/dl text-foreground bg-foreground/6 relative w-full touch-pan-y overflow-x-clip rounded-lg',
    canvas: 'absolute inset-0 block size-full rounded-[inherit]',
    // The lens is a round window. The script moves it with `translate` and its picture the other
    // way; `scale` and `opacity` open it on Kerf's overshoot spring, and they are the only things
    // that ever transition.
    lens: 'pointer-events-none absolute top-0 left-0 scale-[.6] overflow-hidden rounded-full opacity-0 will-change-transform [transition:scale_420ms_cubic-bezier(.3,1.5,.4,1),opacity_140ms_linear] group-data-[lens]/dl:scale-100 group-data-[lens]/dl:opacity-100 motion-reduce:transition-none',
    image: 'absolute top-0 left-0 block max-w-none will-change-transform',
    // The one red in the picture: a hairline, with a thin halo of the page colour to hold it on any tone.
    ring: 'border-primary pointer-events-none absolute inset-0 rounded-full border shadow-[0_0_0_1px_color-mix(in_srgb,var(--background)_55%,transparent)]',
  },
})
