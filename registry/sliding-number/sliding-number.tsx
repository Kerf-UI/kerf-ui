// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import type { ComponentProps, CSSProperties } from 'react'
import {
  DIGITS,
  slidingNumberParts,
  slidingNumberStyles,
  stylesheet,
  type SlidingNumberFormat,
} from './sliding-number.styles'

export type SlidingNumberProps = Omit<ComponentProps<'span'>, 'children'> &
  SlidingNumberFormat & {
    /** The number to show. Change it and the digits that differ slide to their new value. */
    value: number
    /** Time a slide takes, in milliseconds. */
    duration?: number
  }

/**
 * A number whose digits slide vertically to their new value. Pure CSS: the browser animates the
 * change, so there is no JavaScript to ship. Screen readers read the plain value, once.
 */
export function SlidingNumber({
  value,
  decimals,
  minDigits,
  decimalSeparator,
  groupSeparator,
  duration = 600,
  className,
  style,
  ...props
}: SlidingNumberProps) {
  const { parts, text } = slidingNumberParts(value, {
    decimals,
    minDigits,
    decimalSeparator,
    groupSeparator,
  })
  const styles = slidingNumberStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span
        className={styles.root({ className })}
        style={{ '--kerf-sn-duration': `${duration}ms`, ...style } as CSSProperties}
        {...props}
      >
        <span className={styles.sr()}>{text}</span>
        <span className="contents" aria-hidden="true">
          {parts.map((part) =>
            part.kind === 'text' ? (
              <span key={part.key} className={styles.gap()}>
                {part.text}
              </span>
            ) : (
              <span
                key={part.key}
                className={styles.col()}
                style={{ '--kerf-sn-p': part.place } as CSSProperties}
              >
                <span className="invisible">0</span>
                {DIGITS.map((n) => (
                  <span
                    key={n}
                    className={styles.cell()}
                    style={{ '--kerf-sn-n': n } as CSSProperties}
                  >
                    {n}
                  </span>
                ))}
              </span>
            ),
          )}
        </span>
      </span>
    </>
  )
}
