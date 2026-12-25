// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { auroraVars, auroraTextStyles, defaultColors, stylesheet } from './aurora-text.styles'

export type AuroraTextProps = Omit<ComponentProps<'span'>, 'color'> & {
  /** Colours of the gradient, any CSS colour. Defaults to the theme's two accents. */
  colors?: string[]
  /** Animation speed. 1 is one loop in 8 seconds. */
  speed?: number
}

/** Text filled with a slowly drifting gradient. Pure CSS: nothing runs in JavaScript. */
export function AuroraText({
  colors = defaultColors,
  speed = 1,
  className,
  style,
  children,
  ...props
}: AuroraTextProps) {
  const vars = auroraVars(colors, speed)
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span
        className={auroraTextStyles({ className })}
        style={
          {
            '--kerf-aurora': vars.gradient,
            '--kerf-aurora-time': vars.time,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </span>
    </>
  )
}
