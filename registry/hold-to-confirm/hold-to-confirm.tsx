'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createHoldToConfirm, type HoldToConfirmOptions } from './hold-to-confirm.core'
import { holdToConfirmStyles, stylesheet } from './hold-to-confirm.styles'

export type HoldToConfirmProps = Omit<ComponentProps<'button'>, 'children'> &
  Partial<HoldToConfirmOptions>

/**
 * A button for the things you can't take back. Hold it and colour pours in from the left;
 * it snaps into a check when full. Let go early and it drains back out.
 */
export function HoldToConfirm({
  label = 'Hold to delete',
  done = 'Deleted',
  tone = 'var(--destructive)',
  duration = 1200,
  onConfirm,
  sound = true,
  autoplay = true,
  className,
  style,
  ...props
}: HoldToConfirmProps) {
  const root = useRef<HTMLButtonElement>(null)
  const button = useRef<ReturnType<typeof createHoldToConfirm>>(null)
  const options = { label, done, tone, duration, onConfirm, sound, autoplay }

  useEffect(() => {
    const instance = createHoldToConfirm(root.current!, options)
    button.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => button.current?.update(options))

  // Two copies of the label: the fill's one is clipped to the progress, so the
  // text changes colour exactly where the colour reaches it.
  const rows = (
    <span className="kerf-htc-label">
      <span className="kerf-htc-row" data-row="idle">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
        </svg>
        {label}
      </span>
      <span className="kerf-htc-row" data-row="holding">
        Keep holding
      </span>
      <span className="kerf-htc-row" data-row="done">
        <svg
          className="kerf-htc-check"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        {done}
      </span>
    </span>
  )

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        ref={root}
        type="button"
        className={holdToConfirmStyles({ className })}
        data-state="idle"
        style={{ '--htc-tone': tone, ...style } as CSSProperties}
        aria-label={`${label}. Press and hold to confirm.`}
        {...props}
      >
        <span className="kerf-htc-fill" aria-hidden="true">
          {rows}
        </span>
        <span className="kerf-htc-base" aria-hidden="true">
          {rows}
        </span>
      </button>
    </>
  )
}
