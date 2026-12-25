// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { animatedGradientTextStyles, stylesheet } from './animated-gradient-text.styles'

export type AnimatedGradientTextProps = ComponentProps<'span'> & {
  /** How fast the gradient moves. 1 is a slow drift, 2 is twice as fast. */
  speed?: number
  /** Start and end colour of the gradient, any CSS colour. Defaults to the theme's primary. */
  colorFrom?: string
  /** The colour in the middle of the gradient, any CSS colour. Defaults to the theme's highlight. */
  colorTo?: string
}

/** Text filled with a gradient that flows from left to right, forever. Pure CSS. */
export function AnimatedGradientText({
  speed = 1,
  colorFrom = 'var(--primary)',
  colorTo = 'var(--highlight)',
  className,
  style,
  children,
  ...props
}: AnimatedGradientTextProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span
        className={animatedGradientTextStyles({ className })}
        style={
          {
            '--kerf-bg-size': `${speed * 300}%`,
            '--kerf-from': colorFrom,
            '--kerf-to': colorTo,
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
