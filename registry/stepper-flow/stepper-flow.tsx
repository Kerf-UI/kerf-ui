'use client'
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import {
  createStepperFlow,
  defaultSteps,
  firstState,
  place,
  type Step,
  type StepperFlowOrder,
} from './stepper-flow.core'
import { stepperFlowStyles, stylesheet } from './stepper-flow.styles'

export type { Step, StepperFlowOrder }

export type StepperFlowProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The steps of the flow. Defaults to a four step checkout. */
  steps?: Step[]
  /** The step it opens on. */
  start?: number
  /** The ring, the button and the checks, any CSS colour. */
  accent?: string
  /** Used in the default details. */
  currency?: string
  /** Presses its own button while nobody touches it. */
  autoplay?: boolean
  /** A tick per step, two notes at the end. */
  sound?: boolean
  /** Called with the new step. */
  onStep?: (index: number) => void
  /** Called when the last step is confirmed. */
  onComplete?: (order: StepperFlowOrder) => void
}

/** A checkout stepper: the steps are lines on a drum that rolls on a spring. */
export function StepperFlow({
  steps,
  start = 0,
  accent = 'var(--primary)',
  currency = '€',
  autoplay = true,
  sound = true,
  onStep,
  onComplete,
  className,
  style,
  ...props
}: StepperFlowProps) {
  const root = useRef<HTMLDivElement>(null)
  const flow = useRef<ReturnType<typeof createStepperFlow>>(null)
  const list = steps ?? defaultSteps(currency)
  const options = { steps: list, start, sound, autoplay, onStep, onComplete }
  // The markup only describes the first state; the controller owns it from then on.
  const [first] = useState(() => firstState(list, start))

  useEffect(() => {
    const instance = createStepperFlow(root.current!, options)
    flow.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => flow.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={stepperFlowStyles({ className })}
        style={{ '--sfl-accent': accent, ...style } as CSSProperties}
        role="group"
        aria-label="Checkout"
        {...props}
      >
        <div className="kerf-sfl-left">
          <div className="kerf-sfl-count" aria-live="polite">
            <span className="kerf-sfl-count-n">{first.count}</span>
            <span className="kerf-sfl-count-of"> / {String(list.length).padStart(2, '0')}</span>
            <span className="kerf-sfl-sr">{first.status}</span>
          </div>
          <ol className="kerf-sfl-drum">
            {list.map((step, i) => {
              const at = first.lines[i] ?? { ...place(i - first.first), state: 'todo' }
              return (
                <li
                  key={i}
                  className="kerf-sfl-line"
                  style={
                    {
                      transform: at.transform,
                      opacity: at.opacity,
                      '--sfl-near': at.near,
                    } as CSSProperties
                  }
                  data-state={at.state}
                  aria-current={i === first.first ? 'step' : undefined}
                >
                  <span className="kerf-sfl-name">
                    {step.label}
                    <svg className="kerf-sfl-tick" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M4.5 10.5l3.6 3.6 7.4-8" pathLength={1} />
                    </svg>
                  </span>
                  {step.detail ? <span className="kerf-sfl-detail">{step.detail}</span> : null}
                </li>
              )
            })}
          </ol>
        </div>

        <div className="kerf-sfl-right">
          <button type="button" className="kerf-sfl-go" aria-label={first.next} title={first.next}>
            <svg className="kerf-sfl-ring" viewBox="0 0 100 100" aria-hidden="true">
              <circle className="kerf-sfl-ring-bed" cx="50" cy="50" r="46" />
              <circle
                className="kerf-sfl-ring-fill"
                cx="50"
                cy="50"
                r="46"
                pathLength={1}
                style={{ strokeDashoffset: first.dashoffset }}
              />
            </svg>
            <span className="kerf-sfl-core">
              <svg className="kerf-sfl-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
              <svg className="kerf-sfl-check" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5.5 12.5l4.4 4.4 8.6-9.4" pathLength={1} />
              </svg>
            </span>
          </button>
          <button
            type="button"
            className="kerf-sfl-back"
            disabled={first.first === 0}
            aria-label="Back"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back
          </button>
        </div>
      </div>
    </>
  )
}
