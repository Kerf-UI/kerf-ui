// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import {
  DEFAULT_NEON_COLORS,
  neonGradientCardStyles,
  neonVars,
  stylesheet,
  type NeonGradientCardOptions,
} from './neon-gradient-card.styles'

export type NeonGradientCardProps = ComponentProps<'div'> &
  Partial<NeonGradientCardOptions> & {
    /** Classes for the inner surface, where the padding lives. */
    contentClassName?: string
  }

/** A card with a slowly shifting gradient border and a soft glow. Pure CSS. */
export function NeonGradientCard({
  borderSize = 2,
  borderRadius = 'calc(var(--radius) + 4px)',
  neonColors = DEFAULT_NEON_COLORS,
  glow = 28,
  glowOpacity = 0.55,
  duration = 3,
  className,
  contentClassName,
  style,
  children,
  ...props
}: NeonGradientCardProps) {
  const slots = neonGradientCardStyles()
  const vars = neonVars({ borderSize, borderRadius, neonColors, glow, glowOpacity, duration })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={slots.root({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        <span aria-hidden="true" className={slots.ring()} />
        <span aria-hidden="true" className={slots.glow()} />
        <div className={slots.content({ className: contentClassName })}>{children}</div>
      </div>
    </>
  )
}
