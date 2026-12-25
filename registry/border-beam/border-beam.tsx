// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { CSSProperties } from 'react'
import {
  beamVars,
  borderBeamStyles,
  stylesheet,
  type BorderBeamOptions,
} from './border-beam.styles'

export type BorderBeamProps = Partial<BorderBeamOptions> & {
  /** Classes for the beam itself, e.g. to override its gradient. */
  className?: string
  style?: CSSProperties
}

/**
 * A light that travels around the border of its parent. Put it in a `relative`
 * element with a radius. Pure CSS: it follows the border with `offset-path`.
 */
export function BorderBeam({
  size = 80,
  duration = 6,
  delay = 0,
  colorFrom = 'var(--primary)',
  colorTo = 'var(--highlight)',
  reverse = false,
  initialOffset = 0,
  borderWidth = 1,
  radius = 'var(--radius)',
  className,
  style,
}: BorderBeamProps) {
  const { frame, beam } = beamVars({
    size,
    duration,
    delay,
    colorFrom,
    colorTo,
    reverse,
    initialOffset,
    borderWidth,
    radius,
  })
  const slots = borderBeamStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span aria-hidden="true" className={slots.frame()} style={frame as CSSProperties}>
        <span
          className={slots.beam({ className })}
          style={{ ...beam, ...style } as CSSProperties}
        />
      </span>
    </>
  )
}
