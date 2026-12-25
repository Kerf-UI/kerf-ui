import { tv } from 'tailwind-variants'

/** Rules Tailwind cannot express. Rendered by the component itself, so it works before any script runs. */
export const stylesheet = {
  id: 'kerf-press-weight-text',
  css: `
.kerf-pwt{font-family:var(--font-sans);line-height:.9;letter-spacing:-.01em;touch-action:none;-webkit-tap-highlight-color:transparent}
.kerf-pwt-ch{display:inline-block;transform-origin:50% 100%;font-variation-settings:"wght" 200}
.kerf-pwt[data-live] .kerf-pwt-ch{will-change:transform}
`,
}

export const pressWeightTextStyles = tv({
  slots: {
    display: 'inline-flex',
    root: 'kerf-pwt text-foreground focus-visible:outline-ring relative inline-flex cursor-pointer text-6xl uppercase select-none focus-visible:outline focus-visible:outline-offset-[.12em]',
  },
})
