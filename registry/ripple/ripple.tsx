// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { rippleCircles, rippleStyles, stylesheet } from './ripple.styles'

export type RippleProps = ComponentProps<'div'> & {
  /** Diameter of the innermost circle, in pixels. */
  mainCircleSize?: number
  /** Opacity of the innermost circle. Each circle out is 0.03 fainter. */
  mainCircleOpacity?: number
  /** Number of circles. Each is 70px wider than the one inside it. */
  numCircles?: number
}

/** Concentric circles that pulse outward. Pure CSS: nothing runs in JavaScript. */
export function Ripple({
  mainCircleSize = 210,
  mainCircleOpacity = 0.24,
  numCircles = 8,
  className,
  ...props
}: RippleProps) {
  const { root, circle } = rippleStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div className={root({ className })} {...props}>
        {rippleCircles(numCircles, mainCircleSize, mainCircleOpacity).map((c, i) => (
          <div
            key={i}
            className={circle()}
            style={{
              width: c.size,
              height: c.size,
              opacity: c.opacity,
              animationDelay: `${c.delay}s`,
            }}
          />
        ))}
      </div>
    </>
  )
}
