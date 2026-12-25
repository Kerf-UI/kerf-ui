'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createSubscribeButton, type SubscribeButtonOptions } from './subscribe-button.core'
import { subscribeButtonStyles, stylesheet } from './subscribe-button.styles'

export type SubscribeButtonProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<SubscribeButtonOptions>

/**
 * A "Subscribe" pill that stretches into an email field, sends, and folds into a
 * green "You're on the list". An invalid address shakes it and says why.
 */
export function SubscribeButton({
  action,
  label = 'Subscribe',
  placeholder,
  successLabel = "You're on the list",
  hint = 'One email a month. No spam.',
  successHint = 'Check your inbox to confirm.',
  tone = 'var(--primary)',
  resetAfter = 0,
  duration = 1100,
  className,
  style,
  ...props
}: SubscribeButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createSubscribeButton>>(null)
  const options = {
    action,
    label,
    placeholder,
    successLabel,
    hint,
    successHint,
    tone,
    resetAfter,
    duration,
  }

  useEffect(() => {
    const instance = createSubscribeButton(root.current!, options)
    button.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => button.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={subscribeButtonStyles({ className })}
        data-phase="idle"
        style={{ '--sb-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        <form className="kerf-sub-form" noValidate>
          <div className="kerf-sub-pill" data-phase="idle">
            <button type="button" className="kerf-sub-open" aria-expanded="false">
              <span className="kerf-sub-label">{label}</span>
            </button>
            <input
              className="kerf-sub-input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              aria-label="Email address"
              placeholder={placeholder ?? label}
              inert
            />
            <button type="submit" className="kerf-sub-go" aria-label="Subscribe" inert>
              <svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 10h10.6" pathLength={1} className="kerf-sub-arrow" />
                <path d="m11 5.6 4.4 4.4-4.4 4.4" pathLength={1} className="kerf-sub-arrow" />
                <g className="kerf-sub-spin">
                  <circle cx="10" cy="10" r="7.5" pathLength={100} className="kerf-sub-ring" />
                </g>
              </svg>
            </button>
            <span className="kerf-sub-done" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 20 20">
                <path d="m4.4 10.4 3.8 3.8 7.4-8" pathLength={1} className="kerf-sub-tick" />
              </svg>
              <span className="kerf-sub-done-text">{successLabel}</span>
            </span>
          </div>
        </form>

        <p className="kerf-sub-hint" aria-hidden="true" />
        <span className="kerf-sub-sr" aria-live="polite" />

        {/* hidden twins: each state's exact width, so the morph lands exactly */}
        <span className="kerf-sub-measure" aria-hidden="true">
          <span className="kerf-sub-m" data-twin="idle">
            {label}
          </span>
          <span className="kerf-sub-m" data-twin="success">
            <span style={{ width: 24 }} />
            {successLabel}
          </span>
        </span>
      </div>
    </>
  )
}
