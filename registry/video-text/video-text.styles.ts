// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The stand-in for a video: a gradient of the theme's own colours that drifts
 * sideways, a whole tile per loop so it never jumps.
 */
const CSS = `
@keyframes kerf-video-text-flow {
  to { transform: translate3d(-50%, 0, 0); }
}
.kerf-video-text-flow {
  position: relative;
  overflow: hidden;
  contain: paint;
}
/* Two tiles side by side, slid by one tile: only a transform moves, so the drift stays on the
   compositor and costs no repaint. */
.kerf-video-text-flow::before {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 400%;
  background-image: linear-gradient(
    100deg,
    var(--primary),
    var(--highlight),
    var(--primary)
  );
  background-size: 50% 100%;
  will-change: transform;
  animation: kerf-video-text-flow 8s linear infinite;
}
/* The component pauses the drift while it is off screen or the tab is hidden. */
[data-video-text-paused] .kerf-video-text-flow::before { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .kerf-video-text-flow::before { animation: none; }
}`

export const stylesheet = { id: 'kerf-video-text', css: CSS }

export const videoTextStyles = tv({
  slots: {
    // The font, weight and letter spacing of this element are the ones the text is cut in.
    root: 'relative size-full font-sans font-black tracking-tighter uppercase',
    // Hidden until the mask is drawn, so the plain video never flashes.
    mask: 'absolute inset-0 opacity-0 transition-opacity duration-300 [mask-position:center] [mask-repeat:no-repeat] [mask-size:100%_100%] data-ready:opacity-100 [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:100%_100%]',
    media: 'size-full object-cover',
  },
})
