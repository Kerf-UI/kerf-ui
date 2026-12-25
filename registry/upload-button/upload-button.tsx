'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  UPLOAD_BUTTON_DROP_LABEL,
  createUploadButton,
  type UploadButtonOptions,
} from './upload-button.core'
import { uploadButtonStyles, stylesheet } from './upload-button.styles'

export type UploadButtonProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<UploadButtonOptions> & {
    variant?: 'primary' | 'secondary'
    size?: 'md' | 'sm'
  }

const Kind = () => (
  <span className="kerf-upl-kind">
    <svg width="18" height="18" viewBox="0 0 20 20">
      <g data-k="file">
        <path d="M5.5 2.5h6L15 6v10.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z" />
        <path d="M11.5 2.5V6H15" />
      </g>
      <g data-k="image">
        <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" />
        <circle cx="7" cy="8" r="1.4" />
        <path d="m3 15 4.5-4.5 3.5 3.5 2.5-2.5 3.5 3.5" />
      </g>
      <g data-k="video">
        <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
        <path d="m8.4 7.9 4 2.1-4 2.1Z" />
      </g>
    </svg>
  </span>
)

const Tail = () => (
  <span className="kerf-upl-tail" aria-hidden="true">
    <svg width="24" height="24" viewBox="0 0 20 20">
      <circle cx="10" cy="10" r="7.5" className="kerf-upl-track" />
      <circle cx="10" cy="10" r="7.5" pathLength={100} className="kerf-upl-ring" />
      <path d="m6.2 10.4 2.6 2.6 5-5.4" pathLength={1} className="kerf-upl-check" />
      <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength={1} className="kerf-upl-retry" />
      <path d="M15.2 4.6v3.2H12" pathLength={1} className="kerf-upl-retry kerf-upl-retry-h" />
    </svg>
  </span>
)

const Cross = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="m3 3 6 6M9 3 3 9" />
  </svg>
)

const Lead = ({ text }: { text: string }) => (
  <span className="kerf-upl-lead">
    <span className="kerf-upl-ico" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 20 20">
        <g className="kerf-upl-up">
          <path d="M10 12.8V3.8" />
          <path d="m6 7.8 4-4.1 4 4.1" />
        </g>
        <path d="M4.8 16.4h10.4" />
      </svg>
    </span>
    <span className="kerf-upl-text">{text}</span>
  </span>
)

/**
 * An upload button that morphs through the whole job. It opens a real file picker
 * (or takes a dropped file), widens into a file chip with a progress ring, closes
 * the ring into a check, and keeps a small × to clear it.
 */
export function UploadButton({
  action,
  label = 'Upload file',
  meta = 'PNG, JPG or PDF · up to 10 MB',
  accept = '',
  maxSize = 0,
  sample,
  onClear,
  fail = 'never',
  duration = 2800,
  autoplay = false,
  resetAfter = 0,
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: UploadButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<ReturnType<typeof createUploadButton>>(null)
  const options = {
    action,
    label,
    meta,
    accept,
    maxSize,
    sample,
    onClear,
    fail,
    duration,
    autoplay,
    resetAfter,
  }

  useEffect(() => {
    const instance = createUploadButton(root.current!, options)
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
        className={uploadButtonStyles({ className })}
        data-phase="idle"
        data-variant={variant}
        data-size={size}
        {...props}
      >
        <div className="kerf-upl-pill" data-phase="idle">
          <button type="button" className="kerf-upl-main">
            <Lead text={label} />
            <span className="kerf-upl-chip" data-kind="file" aria-hidden="true">
              <Kind />
              <span className="kerf-upl-name" />
            </span>
            <Tail />
          </button>
          <button type="button" className="kerf-upl-x" aria-label="Remove file">
            <Cross />
          </button>
        </div>

        <p className="kerf-upl-hint" aria-hidden="true">
          <span>
            <i className="kerf-upl-dot" />
            {meta}
          </span>
        </p>

        {sample ? (
          <button type="button" className="kerf-upl-sample">
            Try with a sample
          </button>
        ) : null}

        <input
          type="file"
          className="kerf-upl-input"
          accept={accept || undefined}
          tabIndex={-1}
          aria-hidden="true"
        />
        <span className="kerf-upl-sr" aria-live="polite" />

        {/* hidden twins: each state's exact width, so the morph lands exactly */}
        <span className="kerf-upl-measure" aria-hidden="true">
          <span className="kerf-upl-pill kerf-upl-pill-m" data-twin="idle" data-phase="idle">
            <span className="kerf-upl-main">
              <Lead text={label} />
            </span>
          </span>
          <span
            className="kerf-upl-pill kerf-upl-pill-m"
            data-twin="drop"
            data-phase="idle"
            data-drag="1"
          >
            <span className="kerf-upl-main">
              <Lead text={UPLOAD_BUTTON_DROP_LABEL} />
            </span>
          </span>
          <span className="kerf-upl-pill kerf-upl-pill-m" data-twin="file" data-phase="loading">
            <span className="kerf-upl-main">
              <span className="kerf-upl-chip" data-kind="file">
                <Kind />
                <span className="kerf-upl-name" />
              </span>
              <Tail />
            </span>
            <span className="kerf-upl-x">
              <Cross />
            </span>
          </span>
        </span>
      </div>
    </>
  )
}
