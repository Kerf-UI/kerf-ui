// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { marqueeStyles, stylesheet } from './marquee.styles'

export type MarqueeProps = ComponentProps<'div'> & {
  /** Run the other way. */
  reverse?: boolean
  /** Pause while the pointer is over the marquee or focus is inside it. */
  pauseOnHover?: boolean
  /** Scroll top to bottom instead of left to right. */
  vertical?: boolean
  /** Fade both ends into the background with a mask. */
  fade?: boolean
  /** How many copies of the content to loop. Raise it when the content is narrower than the marquee. */
  repeat?: number
  /** Seconds for one full loop. Defaults to 40. A `[--duration:20s]` class works too. */
  duration?: number
}

/** Content that loops forever. The motion is pure CSS, so nothing runs in JavaScript. */
export function Marquee({
  reverse = false,
  pauseOnHover = false,
  vertical = false,
  fade = false,
  repeat = 4,
  duration,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  const { root, track } = marqueeStyles({ vertical, reverse, pauseOnHover, fade })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={root({ className })}
        style={
          duration === undefined
            ? style
            : ({ '--duration': `${duration}s`, ...style } as CSSProperties)
        }
        {...props}
      >
        {Array.from({ length: repeat }, (_, i) => (
          // why: copies after the first only fill the loop, so assistive tech and Tab skip them.
          <div key={i} className={track()} aria-hidden={i > 0 || undefined} inert={i > 0}>
            {children}
          </div>
        ))}
      </div>
    </>
  )
}
