// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { pulsatingButtonStyles, pulseVars, stylesheet } from './pulsating-button.styles'

export type PulsatingButtonProps = ComponentProps<'button'> & {
  /** Colour of the ring. Defaults to the button's own colour, `--bg`, which is the theme's primary. */
  pulseColor?: string
  /** Time of one pulse, as a CSS time. */
  duration?: string
  /** How far the ring grows, as a CSS length. */
  distance?: string
  /** "pulse" breathes in and out, "ripple" sends the ring out and fades it. */
  variant?: 'pulse' | 'ripple'
}

/** A button with a ring that pulses around it. CSS only: nothing runs on each frame. */
export function PulsatingButton({
  pulseColor,
  duration = '2.4s',
  distance = '12px',
  variant,
  className,
  style,
  children,
  ...props
}: PulsatingButtonProps) {
  const styles = pulsatingButtonStyles({ variant })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        type="button"
        className={styles.root({ className })}
        style={{ ...pulseVars({ pulseColor, duration, distance }), ...style } as CSSProperties}
        {...props}
      >
        <span className={styles.label()}>{children}</span>
        <span className={styles.ring()} aria-hidden="true" />
      </button>
    </>
  )
}
