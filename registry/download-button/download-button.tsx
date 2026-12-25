'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  DOWNLOAD_BUTTON_LABELS,
  createDownloadButton,
  type DownloadButtonOptions,
} from './download-button.core'
import { downloadButtonStyles, stylesheet } from './download-button.styles'

export type DownloadButtonProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<DownloadButtonOptions> & {
    variant?: 'primary' | 'secondary'
    size?: 'md' | 'sm'
  }

/**
 * A download button that is its own progress bar. It folds into a pill that fills
 * as bytes arrive, shrinks to a circle with a check, then opens to "Open file".
 * On failure the fill drains, the pill shakes and offers "Retry".
 */
export function DownloadButton({
  action,
  label = 'Download',
  doneLabel = 'Open file',
  meta = 'kerf-ui-kit.zip · 24 MB',
  onOpen,
  fail = 'never',
  duration = 2600,
  autoplay = false,
  resetAfter = 0,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: DownloadButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createDownloadButton>>(null)
  const options = { action, label, doneLabel, meta, onOpen, fail, duration, autoplay, resetAfter }

  useEffect(() => {
    const instance = createDownloadButton(root.current!, options)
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
        className={downloadButtonStyles({ className })}
        data-phase="idle"
        data-variant={variant}
        data-size={size}
        {...props}
      >
        <button type="button" className="kerf-dl-btn" data-phase="idle">
          <span className="kerf-dl-fill" aria-hidden="true" />
          <span className="kerf-dl-ico" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 20 20">
              <g className="kerf-dl-bob">
                <path d="M10 3.6v9" pathLength={1} className="kerf-dl-arrow" />
                <path d="m6 8.8 4 4.1 4-4.1" pathLength={1} className="kerf-dl-arrow" />
              </g>
              <path d="M4.8 16.4h10.4" pathLength={1} className="kerf-dl-tray" />
              <path d="m5.6 10.4 3 3 5.8-6.2" pathLength={1} className="kerf-dl-check" />
              <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength={1} className="kerf-dl-retry" />
              <path d="M15.2 4.6v3.2H12" pathLength={1} className="kerf-dl-retry kerf-dl-retry-h" />
            </svg>
          </span>
          <span className="kerf-dl-text">{label}</span>
        </button>

        <p className="kerf-dl-hint" aria-hidden="true">
          <span>
            <i className="kerf-dl-dot" />
            {meta}
          </span>
        </p>

        <span className="kerf-dl-sr" aria-live="polite" />

        {/* hidden twins: each state's exact width, so the morph lands exactly */}
        <span className="kerf-dl-measure" aria-hidden="true">
          <span className="kerf-dl-btn kerf-dl-btn-m" data-twin="idle">
            <span className="kerf-dl-ico" />
            <span className="kerf-dl-text">{label}</span>
          </span>
          <span className="kerf-dl-btn kerf-dl-btn-m" data-twin="loading" data-phase="loading">
            <span className="kerf-dl-ico" />
            <span className="kerf-dl-text">{DOWNLOAD_BUTTON_LABELS.progress}</span>
          </span>
          <span className="kerf-dl-btn kerf-dl-btn-m" data-twin="success" data-phase="success">
            <span className="kerf-dl-ico" />
            <span className="kerf-dl-text">{doneLabel}</span>
          </span>
          <span className="kerf-dl-btn kerf-dl-btn-m" data-twin="error" data-phase="error">
            <span className="kerf-dl-ico" />
            <span className="kerf-dl-text">{DOWNLOAD_BUTTON_LABELS.error}</span>
          </span>
        </span>
      </div>
    </>
  )
}
