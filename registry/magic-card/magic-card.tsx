'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createMagicCard } from './magic-card.core'
import {
  MAGIC_CARD_DEFAULTS,
  magicCardStyles,
  magicCardVars,
  stylesheet,
  type MagicCardOptions,
} from './magic-card.styles'

export type MagicCardProps = ComponentProps<'div'> & Partial<MagicCardOptions>

/** A card whose border and surface light up under the pointer. */
export function MagicCard({
  mode = MAGIC_CARD_DEFAULTS.mode,
  gradientSize = MAGIC_CARD_DEFAULTS.gradientSize,
  gradientFrom = MAGIC_CARD_DEFAULTS.gradientFrom,
  gradientTo = MAGIC_CARD_DEFAULTS.gradientTo,
  gradientColor = MAGIC_CARD_DEFAULTS.gradientColor,
  glowFrom = MAGIC_CARD_DEFAULTS.glowFrom,
  glowTo = MAGIC_CARD_DEFAULTS.glowTo,
  glowAngle = MAGIC_CARD_DEFAULTS.glowAngle,
  glowSize = MAGIC_CARD_DEFAULTS.glowSize,
  glowBlur = MAGIC_CARD_DEFAULTS.glowBlur,
  glowOpacity = MAGIC_CARD_DEFAULTS.glowOpacity,
  className,
  style,
  children,
  ...props
}: MagicCardProps) {
  const root = useRef<HTMLDivElement>(null)
  const slots = magicCardStyles()
  const vars = magicCardVars({
    mode,
    gradientSize,
    gradientFrom,
    gradientTo,
    gradientColor,
    glowFrom,
    glowTo,
    glowAngle,
    glowSize,
    glowBlur,
    glowOpacity,
  })

  useEffect(() => {
    const card = createMagicCard(root.current!)
    return () => card.destroy()
  }, [])

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={slots.root({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        {mode === 'orb' ? (
          <span aria-hidden="true" className={slots.orb()} />
        ) : (
          <span aria-hidden="true" className={slots.spot()} />
        )}
        <div className={slots.content()}>{children}</div>
      </div>
    </>
  )
}
