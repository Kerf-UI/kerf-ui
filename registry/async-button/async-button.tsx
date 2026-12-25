'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import {
  ASYNC_BUTTON_LABELS,
  createAsyncButton,
  type AsyncButtonOptions,
} from './async-button.core'
import { asyncButtonStyles, stylesheet } from './async-button.styles'

export type AsyncButtonProps = Omit<ComponentProps<'div'>, 'children'> & Partial<AsyncButtonOptions>

/**
 * One button that tells the truth about a request. It folds into a spinner, then
 * opens to "Saved", or shakes and opens to "Retry" with the reason underneath.
 */
export function AsyncButton({
  action,
  label = 'Save changes',
  tone = 'var(--primary)',
  fail = 'alternate',
  duration = 1100,
  sound = true,
  className,
  style,
  ...props
}: AsyncButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createAsyncButton>>(null)
  const options = { action, label, tone, fail, duration, sound }

  useEffect(() => {
    const instance = createAsyncButton(root.current!, options)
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
        className={asyncButtonStyles({ className })}
        data-phase="idle"
        style={{ '--ab-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        <button type="button" className="kerf-ab-btn" data-phase="idle">
          <span className="kerf-ab-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 20 20">
              <g className="kerf-ab-spin">
                <circle cx="10" cy="10" r="7.5" pathLength={100} className="kerf-ab-ring" />
              </g>
              <path d="m6.2 10.4 2.6 2.6 5-5.4" pathLength={1} className="kerf-ab-check" />
              <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength={1} className="kerf-ab-retry" />
              <path d="M15.2 4.6v3.2H12" pathLength={1} className="kerf-ab-retry kerf-ab-retry-h" />
            </svg>
          </span>
          <span className="kerf-ab-text">{label}</span>
        </button>

        <p className="kerf-ab-hint" aria-hidden="true">
          <span>
            <i className="kerf-ab-dot" />3 unsaved changes
          </span>
        </p>

        <span className="kerf-ab-sr" aria-live="polite" />

        {/* hidden twins: each label's exact width, so the morph lands exactly */}
        <span className="kerf-ab-measure" aria-hidden="true">
          <span className="kerf-ab-btn kerf-ab-btn-m" data-twin="idle">
            <span className="kerf-ab-text">{label}</span>
          </span>
          <span className="kerf-ab-btn kerf-ab-btn-m" data-twin="success" data-phase="success">
            <span className="kerf-ab-ico" />
            <span className="kerf-ab-text">{ASYNC_BUTTON_LABELS.success}</span>
          </span>
          <span className="kerf-ab-btn kerf-ab-btn-m" data-twin="error" data-phase="error">
            <span className="kerf-ab-ico" />
            <span className="kerf-ab-text">{ASYNC_BUTTON_LABELS.error}</span>
          </span>
        </span>
      </div>
    </>
  )
}
