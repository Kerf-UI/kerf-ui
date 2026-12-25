// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

// Until the script has run, the real text is shown as plain text (so the server render is whole);
// once the letters are drawn, that text moves out of sight and stays there for screen readers.
const CSS = `
.kerf-tm-display { position: relative; display: inline-block; white-space: pre; }
.kerf-tm-char { display: inline-block; white-space: pre; }
.kerf-tm:not([data-ready]) .kerf-tm-display { display: none; }
.kerf-tm[data-ready] > .kerf-tm-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-text-morph', css: CSS }

export const textMorphStyles = tv({
  slots: {
    root: 'kerf-tm',
    sr: 'kerf-tm-sr',
    display: 'kerf-tm-display',
  },
})
