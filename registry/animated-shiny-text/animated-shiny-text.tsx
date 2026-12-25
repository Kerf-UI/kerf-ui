// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { animatedShinyTextStyles, stylesheet } from './animated-shiny-text.styles'

export type AnimatedShinyTextProps = ComponentProps<'span'> & {
  /** Width of the band of light, in pixels. */
  shimmerWidth?: number
  /** Colour of the band of light, any CSS colour. */
  shineColor?: string
}

/** Muted text that a band of light sweeps across now and then. Pure CSS. */
export function AnimatedShinyText({
  shimmerWidth = 120,
  shineColor = 'var(--foreground)',
  className,
  style,
  children,
  ...props
}: AnimatedShinyTextProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span
        className={animatedShinyTextStyles({ className })}
        style={
          {
            '--kerf-shiny-width': `${shimmerWidth}px`,
            '--kerf-shine': shineColor,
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
