import { tv } from 'tailwind-variants'

/** Rules Tailwind cannot express. Rendered by the component itself, so it works before any script runs. */
export const stylesheet = {
  id: 'kerf-magnetic-cursor-text',
  css: `
.kerf-mct-root{container-type:inline-size;overflow-x:clip;overflow-clip-margin:24px;touch-action:pan-y}
.kerf-mct-line{font-family:var(--font-sans);font-size:clamp(2.4rem,15cqi,8.5rem);line-height:.98;letter-spacing:-.035em;font-weight:400;font-variation-settings:"wght" 400;text-wrap:balance;user-select:none;-webkit-user-select:none}
.kerf-mct-word{white-space:nowrap}
.kerf-mct-ch{display:inline-block;text-align:center;transform-origin:50% 80%;transition:color .22s cubic-bezier(.2,.8,.2,1)}
.kerf-mct-ch[data-near]{color:var(--primary)}
.kerf-mct-root[data-live] .kerf-mct-ch{will-change:transform}
@media (prefers-reduced-motion: reduce){.kerf-mct-ch{transition:none}}
`,
}

export const magneticCursorTextStyles = tv({
  slots: {
    root: 'kerf-mct-root text-foreground relative block w-full',
    line: 'kerf-mct-line m-0 py-[.18em]',
    sr: 'sr-only',
  },
})
