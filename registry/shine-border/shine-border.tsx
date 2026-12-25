// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import {
  DEFAULT_SHINE_COLORS,
  shineBorderStyles,
  shineVars,
  stylesheet,
} from './shine-border.styles'

export type ShineBorderProps = ComponentProps<'div'> & {
  /** Width of the border, in pixels. */
  borderWidth?: number
  /** Seconds for one full turn. */
  duration?: number
  /** One CSS colour or several, any syntax: `var(--primary)`, `oklch(…)`. */
  shineColor?: string | string[]
}

/**
 * A light that circles the border of its parent. Put it in a `relative`
 * element with a radius: it follows that radius. Pure CSS.
 */
export function ShineBorder({
  borderWidth = 1,
  duration = 8,
  shineColor = DEFAULT_SHINE_COLORS,
  className,
  style,
  ...props
}: ShineBorderProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        aria-hidden="true"
        className={shineBorderStyles({ className })}
        style={{ ...shineVars(borderWidth, duration, shineColor), ...style } as CSSProperties}
        {...props}
      />
    </>
  )
}
