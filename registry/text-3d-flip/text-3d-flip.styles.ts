// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Each letter is a small cube: its front face and an identical second face on the
 * side the letter rolls towards. Rolling the cube a quarter turn swaps one for the
 * other, so when the roll ends and the letter snaps back to rest, nothing changes.
 *
 * Rolling up or down the cube is one line tall (`lh`). Rolling sideways it is one
 * letter wide: `rotateY(-90deg) translateX(50%) rotateY(90deg)` is a push of half the
 * element's own width along z, and the only way to say that in CSS.
 *
 * Kerf's touch: the face that rolls in is Kerf red and cools to the ink colour by the time it
 * lands, so the snap back to rest changes nothing. Only the letters that are rolling get a layer
 * (`will-change` is on while `data-flip` is), and a roll only moves `transform`.
 */
const CSS = `
.kerf-flip-char {
  position: relative;
  display: inline-block;
  transform-style: preserve-3d;
  transform: var(--kerf-flip-rest);
}
.kerf-flip[data-flip='on'] .kerf-flip-char {
  will-change: transform;
  transform: var(--kerf-flip-end);
  transition: transform var(--kerf-flip-duration, 0.6s) cubic-bezier(0.3, 0.7, 0.2, 1)
    var(--kerf-flip-delay, 0s);
}
.kerf-flip-face { display: block; backface-visibility: hidden; }
.kerf-flip-front { transform: var(--kerf-flip-front); }
.kerf-flip-back { position: absolute; inset: 0; transform: var(--kerf-flip-back); }
.kerf-flip[data-flip='on'] .kerf-flip-back {
  animation: kerf-flip-cool var(--kerf-flip-duration, 0.6s) linear var(--kerf-flip-delay, 0s) both;
}
@keyframes kerf-flip-cool {
  0%, 45% { color: var(--primary); }
  100% { color: inherit; }
}

.kerf-flip[data-dir='top'] {
  --kerf-flip-rest: perspective(10lh) translateZ(-0.5lh) rotateX(0deg);
  --kerf-flip-end: perspective(10lh) translateZ(-0.5lh) rotateX(90deg);
  --kerf-flip-front: translateZ(0.5lh);
  --kerf-flip-back: rotateX(-90deg) translateZ(0.5lh);
}
.kerf-flip[data-dir='bottom'] {
  --kerf-flip-rest: perspective(10lh) translateZ(-0.5lh) rotateX(0deg);
  --kerf-flip-end: perspective(10lh) translateZ(-0.5lh) rotateX(-90deg);
  --kerf-flip-front: translateZ(0.5lh);
  --kerf-flip-back: rotateX(90deg) translateZ(0.5lh);
}
.kerf-flip[data-dir='right'] {
  --kerf-flip-rest: perspective(10lh) rotateY(90deg) translateX(50%) rotateY(-90deg) rotateY(0deg);
  --kerf-flip-end: perspective(10lh) rotateY(90deg) translateX(50%) rotateY(-90deg) rotateY(90deg);
  --kerf-flip-front: rotateY(-90deg) translateX(50%) rotateY(90deg);
  --kerf-flip-back: rotateY(-90deg) rotateY(-90deg) translateX(50%) rotateY(90deg);
}
.kerf-flip[data-dir='left'] {
  --kerf-flip-rest: perspective(10lh) rotateY(90deg) translateX(50%) rotateY(-90deg) rotateY(0deg);
  --kerf-flip-end: perspective(10lh) rotateY(90deg) translateX(50%) rotateY(-90deg) rotateY(-90deg);
  --kerf-flip-front: rotateY(-90deg) translateX(50%) rotateY(90deg);
  --kerf-flip-back: rotateY(90deg) rotateY(-90deg) translateX(50%) rotateY(90deg);
}
@media (prefers-reduced-motion: reduce) {
  .kerf-flip-char { transition: none !important; }
  .kerf-flip-back { animation: none !important; }
}`

/** The stylesheet, rendered by the component itself (React hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-text-3d-flip', css: CSS }

export const text3dFlipStyles = tv({
  slots: {
    root: 'kerf-flip w-fit max-w-full',
    word: 'inline-block whitespace-nowrap',
    char: 'kerf-flip-char',
    front: 'kerf-flip-face kerf-flip-front',
    back: 'kerf-flip-face kerf-flip-back',
  },
})

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null

/** The text as words, each as its letters (whole graphemes, so emoji and accents stay in one piece). */
export function flipWords(text: string): string[][] {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      segmenter ? Array.from(segmenter.segment(word), ({ segment }) => segment) : Array.from(word),
    )
}
