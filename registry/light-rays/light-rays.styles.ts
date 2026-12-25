// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * One rule for every ray; each reads its own custom properties. The last tenth
 * of the cycle is the rest between two passes, so 90.909% is the end of a pass
 * and 45.4545% the middle of it.
 */
const KEYFRAMES = `
@keyframes kerf-light-ray {
  0% { opacity: 0; rotate: calc((var(--ray-r) - var(--ray-swing)) * 1deg); }
  45.4545% { opacity: var(--ray-peak); rotate: calc((var(--ray-r) + var(--ray-swing)) * 1deg); }
  90.909%, 100% { opacity: 0; rotate: calc((var(--ray-r) - var(--ray-swing)) * 1deg); }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-light-rays', css: KEYFRAMES }

export const lightRaysStyles = tv({
  slots: {
    root: 'pointer-events-none absolute inset-0 isolate overflow-hidden rounded-[inherit] [contain:paint] [content-visibility:auto]',
    inner: 'absolute inset-0 overflow-hidden',
    glow: 'absolute inset-0 opacity-60',
    ray: [
      'pointer-events-none absolute -top-[12%] left-(--ray-left) h-(--light-rays-length) w-(--ray-width) origin-top -translate-x-1/2 rounded-full',
      'bg-linear-to-b from-[color-mix(in_srgb,var(--light-rays-color)_70%,transparent)] to-transparent',
      'opacity-0 blur-(--light-rays-blur) will-change-[rotate,opacity] [rotate:calc(var(--ray-r)*1deg)]',
      'animate-[kerf-light-ray_var(--ray-period)_ease-in-out_var(--ray-delay)_infinite]',
      'motion-reduce:animate-none motion-reduce:opacity-(--ray-peak)',
    ],
  },
})

export const GLOW_LEFT =
  'radial-gradient(circle at 20% 15%, color-mix(in srgb, var(--light-rays-color) 45%, transparent), transparent 70%)'
export const GLOW_RIGHT =
  'radial-gradient(circle at 80% 10%, color-mix(in srgb, var(--light-rays-color) 35%, transparent), transparent 75%)'

/** The custom properties on the root, from the component's props. */
export function lightRaysVars(options: { color: string; blur: number; length: string }) {
  return `--light-rays-color:${options.color};--light-rays-blur:${options.blur}px;--light-rays-length:${options.length}`
}
