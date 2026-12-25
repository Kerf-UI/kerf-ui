// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import {
  circularProgressPercent,
  circularProgressStyles,
  circularProgressVars,
  stylesheet,
} from './animated-circular-progress-bar.styles'

export type AnimatedCircularProgressBarProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The current value, between `min` and `max`. */
  value?: number
  min?: number
  max?: number
  /** The gauge's colour. Any CSS colour; defaults to the primary token. */
  color?: string
  /** The colour of the remaining track. */
  trackColor?: string
  /** Show the percentage in the middle. */
  showValue?: boolean
}

/** A circular gauge. The arc and the number animate together when the value changes. */
export function AnimatedCircularProgressBar({
  value = 0,
  min = 0,
  max = 100,
  color = 'var(--primary)',
  trackColor = 'color-mix(in srgb, var(--foreground) 14%, transparent)',
  showValue = true,
  className,
  style,
  'aria-label': label = 'Progress',
  ...props
}: AnimatedCircularProgressBarProps) {
  const styles = circularProgressStyles()
  const percent = circularProgressPercent(value, min, max)

  return (
    <>
      <style href={stylesheet.id} precedence="medium">
        {stylesheet.css}
      </style>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        className={styles.root({ class: className })}
        style={{ ...circularProgressVars(percent, color, trackColor), ...style } as CSSProperties}
        {...props}
      >
        <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={styles.svg()}>
          <circle
            className="kerf-cpb-track"
            cx="50"
            cy="50"
            r="45"
            pathLength="100"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle
            className="kerf-cpb-arc"
            cx="50"
            cy="50"
            r="45"
            pathLength="100"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>
        {showValue && <span aria-hidden="true" className={styles.value()} />}
      </div>
    </>
  )
}
