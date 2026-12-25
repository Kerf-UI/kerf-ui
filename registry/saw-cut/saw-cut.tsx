'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { createSawCut } from './saw-cut.core'
import { arrows, sawCutStyles } from './saw-cut.styles'

export type SawCutProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** What shows on the left of the cut. */
  before: ReactNode
  /** What shows on the right of the cut. */
  after: ReactNode
  /** Where the blade starts, from 0 to 100. */
  defaultPosition?: number
  /** How far the blade goes to the left, from 0 to 100. */
  min?: number
  /** How far the blade goes to the right, from 0 to 100. */
  max?: number
  /** Lean of the cut, in degrees from the vertical. */
  angle?: number
  /** Width of the blade, in pixels. */
  gap?: number
  /** Where the grip sits along the blade, from 0 (top) to 100 (bottom). */
  gripPosition?: number
  /** Press a control on one side and its twin on the other side is pressed too. */
  mirror?: boolean
  /** Slide a little, once, when it first comes into view. */
  hint?: boolean
  /** Called with the position (0 to 100) the visitor picks. */
  onPositionChange?: (position: number) => void
  /** The accessible name of the blade, which is a slider. */
  sliderLabel?: string
}

const styles = sawCutStyles()

/** Two versions of the same thing in one frame, parted by a slanted cut you can drag. */
export function SawCut({
  before,
  after,
  defaultPosition = 50,
  min = 0,
  max = 100,
  angle = 12.5,
  gap = 10,
  gripPosition = 50,
  mirror = false,
  hint = true,
  onPositionChange,
  sliderLabel = 'Position of the cut',
  className,
  style,
  ...props
}: SawCutProps) {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ReturnType<typeof createSawCut>>(undefined)
  const options = { defaultPosition, min, max, angle, mirror, hint, onChange: onPositionChange }

  useEffect(() => {
    instance.current = createSawCut(root.current!, options)
    return () => instance.current?.destroy()
    // why: created once; later option changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => instance.current?.update(options))

  return (
    <div
      ref={root}
      className={styles.root({ class: className })}
      style={
        {
          '--sc-pos': `${defaultPosition}%`,
          '--sc-angle': `${angle}deg`,
          '--sc-gap': `${gap}px`,
          '--sc-grip': `${gripPosition}%`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div data-sc-side="after" className={styles.after()}>
        {after}
      </div>
      <div data-sc-side="before" className={styles.before()}>
        {before}
      </div>
      <div
        data-sc-handle=""
        role="slider"
        tabIndex={0}
        aria-label={sliderLabel}
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={defaultPosition}
        className={styles.handle()}
      >
        <span className={styles.blade()} aria-hidden="true" />
        <span className={styles.grip()} aria-hidden="true">
          <svg
            className={styles.arrows()}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={arrows} />
          </svg>
        </span>
      </div>
    </div>
  )
}
