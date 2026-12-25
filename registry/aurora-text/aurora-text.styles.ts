// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-aurora {
  0%, 100% { background-position: 0% 50%; }
  25% { background-position: 50% 100%; }
  50% { background-position: 100% 50%; }
  75% { background-position: 50% 0%; }
}`

/** Rendered by the component itself, so the effect works without client JavaScript. */
export const stylesheet = { id: 'kerf-aurora-text', css: KEYFRAMES }

/** The colours the gradient drifts through: the theme's two accents, so it suits any theme. */
export const defaultColors = ['var(--primary)', 'var(--highlight)', 'var(--primary)']

export const auroraTextStyles = tv({
  base: [
    'inline-block bg-(image:--kerf-aurora) bg-size-[200%_200%] bg-position-[50%_50%] bg-clip-text text-transparent',
    'animate-[kerf-aurora_8s_ease-in-out_infinite] [animation-duration:var(--kerf-aurora-time)] motion-reduce:animate-none',
  ],
})

/** Values of the two custom properties the classes read: the gradient and the loop time. */
export function auroraVars(colors: string[], speed: number) {
  const first = colors[0] ?? defaultColors[0]!
  const stops = colors.length > 1 ? colors : [first, first]
  return {
    gradient: `linear-gradient(135deg in oklch, ${stops.join(', ')})`,
    time: `${8 / Math.max(speed, 0.01)}s`,
  }
}
