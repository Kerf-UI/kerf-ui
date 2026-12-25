// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import type { ComponentProps, CSSProperties } from 'react'
import {
  defaultColors,
  glowFillClass,
  glowEffectStyles,
  glowStyle,
  stylesheet,
  type GlowBlur,
  type GlowMode,
} from './glow-effect.styles'

export type GlowEffectProps = ComponentProps<'div'> & {
  /** Colours of the glow, any CSS colour. Defaults to the theme's accents. */
  colors?: string[]
  /** How the glow moves. */
  mode?: GlowMode
  /** Softness, in pixels, or one of the presets. */
  blur?: GlowBlur
  /** Size of the glow relative to its box. Above 1 it spills past the edges. */
  scale?: number
  /** Seconds for one cycle. */
  duration?: number
}

/**
 * A blurred, animated glow behind an element. Put it inside a `relative` parent, before the
 * content: it fills the parent and ignores the pointer. Pure CSS: nothing runs in JavaScript.
 */
export function GlowEffect({
  colors = defaultColors,
  mode = 'rotate',
  blur = 'medium',
  scale = 1,
  duration = 6,
  className,
  style,
  ...props
}: GlowEffectProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        aria-hidden="true"
        className={glowEffectStyles({ mode, className })}
        style={{ ...glowStyle(mode, colors, blur, scale, duration), ...style } as CSSProperties}
        {...props}
      >
        <span className={glowFillClass} />
      </div>
    </>
  )
}
