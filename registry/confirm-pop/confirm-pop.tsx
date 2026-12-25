'use client'
import { useEffect, useId, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createConfirmPop, type ConfirmPopOptions } from './confirm-pop.core'
import { confirmPopStyles, stylesheet } from './confirm-pop.styles'

export type ConfirmPopProps = Omit<ComponentProps<'div'>, 'children'> & Partial<ConfirmPopOptions>

/**
 * A destructive button that asks "are you sure?" by dividing in two, like a drop of liquid:
 * a pale Keep half and a red Delete half. No modal, no popover, nothing to position.
 */
export function ConfirmPop({
  label = 'Delete project',
  confirmLabel = 'Delete',
  cancelLabel = 'Keep',
  doneLabel = 'Deleted',
  tone = 'var(--destructive)',
  timeout = 4000,
  autoplay = true,
  sound = true,
  onConfirm,
  onCancel,
  className,
  style,
  ...props
}: ConfirmPopProps) {
  const root = useRef<HTMLDivElement>(null)
  const pop = useRef<ReturnType<typeof createConfirmPop>>(null)
  const options = {
    label,
    confirmLabel,
    cancelLabel,
    doneLabel,
    tone,
    timeout,
    autoplay,
    sound,
    onConfirm,
    onCancel,
  }
  // The liquid's filter needs an id; colons are stripped so it works inside url().
  const goo = `kerf-cfp-goo${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  useEffect(() => {
    const instance = createConfirmPop(root.current!, options)
    pop.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => pop.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={confirmPopStyles({ className })}
        data-phase="rest"
        style={{ '--cfp-tone': tone, '--cfp-timeout': `${timeout}ms`, ...style } as CSSProperties}
        {...props}
      >
        <div className="kerf-cfp-stage">
          {/* The liquid: two blobs under a blur-and-threshold filter. No text in here. */}
          <svg className="kerf-cfp-defs" width="0" height="0" aria-hidden="true" focusable="false">
            <filter
              id={goo}
              x="-10%"
              y="-60%"
              width="120%"
              height="220%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
              <feColorMatrix
                in="b"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              />
            </filter>
          </svg>
          <div className="kerf-cfp-goo" style={{ filter: `url(#${goo})` }} aria-hidden="true">
            <i className="kerf-cfp-blob kerf-cfp-a" />
            <i className="kerf-cfp-blob kerf-cfp-b" />
          </div>

          <button
            type="button"
            className="kerf-cfp-btn kerf-cfp-main"
            aria-expanded="false"
            tabIndex={0}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4.5 6h11M8 6V4.6c0-.6.4-1.1 1-1.1h2c.6 0 1 .5 1 1.1V6M6 6l.6 8.9c.1.9.8 1.6 1.7 1.6h3.4c.9 0 1.600-.7 1.700-1.600L14 6" />
            </svg>
            {label}
          </button>
          <div className="kerf-cfp-pair" role="group" aria-label={`${label}?`}>
            <button type="button" className="kerf-cfp-btn kerf-cfp-keep" tabIndex={-1}>
              {cancelLabel}
            </button>
            <button type="button" className="kerf-cfp-btn kerf-cfp-yes" tabIndex={-1}>
              <i className="kerf-cfp-clock" aria-hidden="true" />
              <span>{confirmLabel}</span>
            </button>
          </div>
          <div className="kerf-cfp-btn kerf-cfp-done" role="status" />
        </div>
      </div>
    </>
  )
}
