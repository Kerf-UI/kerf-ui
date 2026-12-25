'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useRef, type ComponentProps } from 'react'
import { ripple } from './ripple-button.core'
import { rippleButtonStyles, stylesheet } from './ripple-button.styles'

export type RippleButtonProps = ComponentProps<'button'> & {
  /** Colour of the ripple, any CSS colour. */
  rippleColor?: string
  /** Time the ripple takes to grow and fade, as a CSS time. */
  duration?: string
}

/** A button that sends a ripple out from the point you click. No React state: the ripple removes itself. */
export function RippleButton({
  rippleColor = 'color-mix(in srgb, var(--primary-foreground) 32%, transparent)',
  duration = '600ms',
  className,
  children,
  onClick,
  ...props
}: RippleButtonProps) {
  const layer = useRef<HTMLSpanElement>(null)
  const styles = rippleButtonStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        type="button"
        className={styles.root({ className })}
        onClick={(event) => {
          ripple(layer.current!, event, { color: rippleColor, duration })
          onClick?.(event)
        }}
        {...props}
      >
        <span className={styles.label()}>{children}</span>
        <span ref={layer} className={styles.layer()} aria-hidden="true" />
      </button>
    </>
  )
}
