import { tv } from 'tailwind-variants'

/** Rules Tailwind cannot express. Rendered by the component itself, so it works before any script runs. */
export const stylesheet = {
  id: 'kerf-pendulum-type',
  css: `
.kerf-pt-root{--kerf-pt-thread:.85em;overflow-x:clip;max-width:100%}
.kerf-pt-line{display:flex;flex-wrap:wrap;justify-content:center;column-gap:.32em;row-gap:.25em;font-family:var(--font-sans);font-weight:700;line-height:1;letter-spacing:-.02em;touch-action:pan-y}
.kerf-pt-word{position:relative;display:inline-flex;padding-top:var(--kerf-pt-thread);white-space:nowrap}
.kerf-pt-ch{position:relative;display:inline-block;transform-origin:50% calc(-1 * var(--kerf-pt-thread))}
.kerf-pt-root[data-live] .kerf-pt-ch{will-change:transform}
.kerf-pt-root[data-threads] .kerf-pt-word::before{content:"";position:absolute;left:-.12em;right:-.12em;top:0;height:1px;background:var(--muted-foreground)}
.kerf-pt-root[data-threads] .kerf-pt-ch::before{content:"";position:absolute;left:50%;bottom:100%;width:1px;height:calc(var(--kerf-pt-thread) + .06em);margin-left:-.5px;background:color-mix(in oklab,var(--muted-foreground) 60%,transparent)}
.kerf-pt-root[data-threads] .kerf-pt-ch::after{content:"";position:absolute;left:50%;top:calc(-1 * var(--kerf-pt-thread) - 2px);width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--muted-foreground);transition:background-color .9s ease-out,transform .9s cubic-bezier(.3,1.5,.4,1)}
.kerf-pt-root[data-threads] .kerf-pt-ch[data-hot]::after{background:var(--primary);transform:scale(1.5);transition-duration:60ms,.35s}
@media (prefers-reduced-motion: reduce){.kerf-pt-root .kerf-pt-ch::after{transition:none}}
`,
}

export const pendulumTypeStyles = tv({
  slots: {
    root: 'kerf-pt-root text-foreground text-center',
    sr: 'sr-only',
    line: 'kerf-pt-line',
    caption: 'text-muted-foreground font-mono mt-4 text-[10px] leading-snug font-medium',
  },
})
