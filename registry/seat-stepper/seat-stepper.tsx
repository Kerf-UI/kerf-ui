'use client'
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { createSeatStepper, firstState } from './seat-stepper.core'
import { seatStepperStyles, stylesheet } from './seat-stepper.styles'

export type SeatStepperProps = Omit<
  ComponentProps<'div'>,
  'onChange' | 'defaultValue' | 'children'
> & {
  /** What you are counting, in the plural. */
  label?: string
  /** Controlled value. Leave it out for an uncontrolled stepper. */
  value?: number
  /** Starting value when uncontrolled. */
  defaultValue?: number
  /** Lowest value. */
  min?: number
  /** Highest value. */
  max?: number
  /** Unit price for the line underneath. 0 hides the line. */
  price?: number
  /** Symbol before prices. */
  currency?: string
  /** Colour of the + button, any CSS colour. */
  tone?: string
  /** Called with the new value. */
  onChange?: (value: number) => void
  /** Adds and removes a few seats, silently, while nobody is using it. */
  autoplay?: boolean
  /** A tick per step, a dull knock at a limit. */
  sound?: boolean
}

/** A quantity stepper whose digits roll like an odometer. Hold a button to repeat. */
export function SeatStepper({
  label = 'Seats',
  value,
  defaultValue = 3,
  min = 1,
  max = 10,
  price = 19,
  currency = '€',
  tone = 'var(--primary)',
  onChange,
  autoplay = true,
  sound = true,
  className,
  style,
  ...props
}: SeatStepperProps) {
  const root = useRef<HTMLDivElement>(null)
  const stepper = useRef<ReturnType<typeof createSeatStepper>>(null)
  const options = {
    label,
    value,
    defaultValue,
    min,
    max,
    price,
    currency,
    onChange,
    autoplay,
    sound,
  }
  // The markup only describes the first state; the controller owns it from then on.
  const [first] = useState(() => firstState(options))
  const unit = label.toLowerCase()

  useEffect(() => {
    const instance = createSeatStepper(root.current!, options)
    stepper.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => stepper.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={seatStepperStyles({ className })}
        role="group"
        aria-label={label}
        style={{ '--rlc-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        <span className="kerf-rlc-label" aria-hidden="true">
          {label}
        </span>
        <div className="kerf-rlc-stepper">
          <button
            type="button"
            data-dir="-1"
            className="kerf-rlc-btn"
            aria-label={`Fewer ${unit}`}
            aria-disabled={first.atMin}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </button>
          <span className="kerf-rlc-num" aria-hidden="true">
            {first.n}
          </span>
          <button
            type="button"
            data-dir="1"
            className="kerf-rlc-btn kerf-rlc-add"
            aria-label={`More ${unit}`}
            aria-disabled={first.atMax}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M5 12h14M12 5v14"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        {price > 0 && (
          <span className="kerf-rlc-price" aria-hidden="true">
            {currency}
            {price}
            <span className="kerf-rlc-x">×</span>
            <span className="kerf-rlc-roll" data-roll="count">
              {first.n}
            </span>
            <span className="kerf-rlc-x">=</span>
            <b className="kerf-rlc-total">
              {currency}
              <span className="kerf-rlc-roll" data-roll="total">
                {first.total}
              </span>
            </b>
          </span>
        )}
        <output className="kerf-rlc-sr" aria-live="polite">
          {first.status}
        </output>
      </div>
    </>
  )
}
