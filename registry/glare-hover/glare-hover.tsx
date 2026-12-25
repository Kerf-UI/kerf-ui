// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import {
  glareHoverStyles,
  glareVars,
  stylesheet,
  type GlareHoverOptions,
} from './glare-hover.styles'

export type GlareHoverProps = ComponentProps<'div'> & Partial<GlareHoverOptions>

/**
 * A band of light that sweeps across its content on hover or focus.
 * Pure CSS. Give it a radius and a background through `className`.
 */
export function GlareHover({
  color = 'var(--primary)',
  opacity = 0.14,
  angle = -45,
  size = 250,
  duration = 650,
  playOnce = false,
  className,
  style,
  children,
  ...props
}: GlareHoverProps) {
  const vars = glareVars({ color, opacity, angle, size, duration, playOnce })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        data-once={playOnce || undefined}
        className={glareHoverStyles({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        {children}
      </div>
    </>
  )
}
