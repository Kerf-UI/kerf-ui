// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-shiny-text {
  0%, 90%, 100% { background-position: calc(-100% - var(--kerf-shiny-width)) 0; }
  30%, 60% { background-position: calc(100% + var(--kerf-shiny-width)) 0; }
}`

/** Rendered by the component itself, so the effect works without client JavaScript. */
export const stylesheet = { id: 'kerf-animated-shiny-text', css: KEYFRAMES }

export const animatedShinyTextStyles = tv({
  base: [
    // The text is clipped out of a soft band of light over a flat muted fill. The fill is the
    // background colour, so the animation only has one layer to move.
    'inline-block bg-clip-text bg-no-repeat text-transparent',
    'bg-[linear-gradient(100deg,transparent,var(--kerf-shine),transparent)]',
    '[background-color:color-mix(in_oklab,var(--kerf-base,var(--muted-foreground))_70%,transparent)]',
    '[background-size:var(--kerf-shiny-width)_100%]',
    '[background-position:calc(-100%_-_var(--kerf-shiny-width))_0]',
    'animate-[kerf-shiny-text_8s_ease-in-out_infinite] motion-reduce:animate-none',
  ],
})
