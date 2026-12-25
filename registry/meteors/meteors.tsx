// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { meteorItems, meteorsStyles, meteorsVars, stylesheet } from './meteors.styles'

export type MeteorsProps = ComponentProps<'div'> & {
  /** How many meteors. */
  number?: number
  /** Shortest wait before a meteor first appears, in seconds. */
  minDelay?: number
  /** Longest wait before a meteor first appears, in seconds. */
  maxDelay?: number
  /** Fastest crossing, in seconds. */
  minDuration?: number
  /** Slowest crossing, in seconds. */
  maxDuration?: number
  /** Direction of travel in degrees, as in CSS: 0 is right, 90 is down. */
  angle?: number
}

/** Streaks of light that cross their container. Pure CSS: nothing runs in JavaScript. Colour follows the text colour. */
export function Meteors({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 110,
  className,
  style,
  ...props
}: MeteorsProps) {
  const meteors = meteorItems({ number, minDelay, maxDelay, minDuration, maxDuration, angle })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        aria-hidden="true"
        className={meteorsStyles({ className })}
        style={{ ...meteorsVars(angle), ...style } as CSSProperties}
        {...props}
      >
        {meteors.map((m, i) => (
          <span
            key={i}
            className="kerf-meteor"
            style={
              {
                left: `${m.left}%`,
                '--delay': `${m.delay}s`,
                '--duration': `${m.duration}s`,
                '--rest': m.rest,
                '--tail': `${m.tail}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  )
}
