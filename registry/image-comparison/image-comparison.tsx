'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { createImageComparison, type ImageComparisonMode } from './image-comparison.core'
import { icons, imageComparisonStyles } from './image-comparison.styles'

export type ImageComparisonProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What shows on the left of the divider: an image, or any block. */
  before: ReactNode
  /** What shows on the right of the divider. */
  after: ReactNode
  /** `drag`: press and drag. `hover`: the divider follows the mouse (touch still drags). */
  mode?: ImageComparisonMode
  /** Let the divider overshoot and settle like a spring. */
  spring?: boolean
  /** Where the divider starts, from 0 to 100. */
  defaultPosition?: number
  /** Called with the position (0 to 100) the visitor picks. */
  onPositionChange?: (position: number) => void
  /** Corner tags for the two sides, such as ['Before', 'After']. */
  labels?: [string, string]
  /** The accessible name of the slider. */
  sliderLabel?: string
}

const styles = imageComparisonStyles()

/** A before/after slider over two images or two blocks. The divider is a keyboard-usable slider. */
export function ImageComparison({
  before,
  after,
  mode = 'drag',
  spring = false,
  defaultPosition = 50,
  onPositionChange,
  labels,
  sliderLabel = 'Comparison position',
  className,
  ...props
}: ImageComparisonProps) {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ReturnType<typeof createImageComparison>>(undefined)
  const options = { mode, spring, defaultPosition, onChange: onPositionChange }

  useEffect(() => {
    instance.current = createImageComparison(root.current!, options)
    return () => instance.current?.destroy()
    // why: created once; later option changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => instance.current?.update(options))

  return (
    <div ref={root} className={styles.root({ class: className })} data-mode={mode} {...props}>
      <div className={styles.after()}>{after}</div>
      <div className={styles.before()}>{before}</div>
      {labels && (
        <>
          <span className={styles.label({ class: 'left-3' })}>{labels[0]}</span>
          <span className={styles.label({ class: 'right-3' })}>{labels[1]}</span>
        </>
      )}
      <div
        data-ic-handle=""
        role="slider"
        tabIndex={0}
        aria-label={sliderLabel}
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={defaultPosition}
        className={styles.handle()}
      >
        <span className={styles.line()} aria-hidden="true" />
        <span className={styles.grip()} aria-hidden="true">
          <svg
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={icons.left} />
            <path d={icons.right} />
          </svg>
        </span>
      </div>
    </div>
  )
}
