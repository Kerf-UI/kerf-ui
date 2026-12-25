'use client'
import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { createStretchSwitch, restingStyle } from './stretch-switch.core'
import { stretchSwitchStyles, stylesheet } from './stretch-switch.styles'

export type StretchSwitchProps = Omit<
  ComponentProps<'div'>,
  'onChange' | 'defaultChecked' | 'children'
> & {
  /** The setting's name, also the switch's label. */
  label?: string
  /** A quieter line under the label. An empty string hides it. */
  hint?: string
  /** Controlled value. Leave it out for an uncontrolled switch. */
  checked?: boolean
  /** Starting value when uncontrolled. */
  defaultChecked?: boolean
  /** Called with the new value. */
  onChange?: (checked: boolean) => void
  /** The "on" colour, any CSS colour. */
  tone?: string
  /** Size of the switch. */
  size?: 'sm' | 'md' | 'lg'
  /** What the knob shows: a sun and a moon, an I and an O, or nothing. */
  glyph?: 'theme' | 'mark' | 'none'
  /** Flips itself, silently, while nobody touches it. Never when `checked` is set. */
  autoplay?: boolean
  /** A click on the flip and a soft knock when the drop hits the end. */
  sound?: boolean
}

/** A switch whose knob stretches like a drop as it travels, then squashes against the end. */
export function StretchSwitch({
  label = 'Dark mode',
  hint = 'Easier on the eyes at night',
  checked,
  defaultChecked = true,
  onChange,
  tone = 'var(--primary)',
  size = 'md',
  glyph = 'theme',
  autoplay = true,
  sound = true,
  className,
  style,
  ...props
}: StretchSwitchProps) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const control = useRef<ReturnType<typeof createStretchSwitch>>(null)
  const options = { checked, defaultChecked, onChange, autoplay, sound }
  // The markup only describes the first state; the controller owns it from then on.
  const [first] = useState(() => {
    const on = checked ?? defaultChecked
    return { on, ...restingStyle(on) }
  })

  useEffect(() => {
    const instance = createStretchSwitch(root.current!, options)
    control.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => control.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={stretchSwitchStyles({ className })}
        data-size={size}
        data-on={first.on}
        style={{ '--lqt-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        {(label || hint) && (
          <label className="kerf-lqt-text" htmlFor={id}>
            {label && <span className="kerf-lqt-label">{label}</span>}
            {hint && <span className="kerf-lqt-hint">{hint}</span>}
          </label>
        )}
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={first.on}
          className="kerf-lqt-track"
          style={first.track as CSSProperties}
        >
          <span className="kerf-lqt-knob" style={first.knob as CSSProperties}>
            {glyph === 'theme' && (
              <>
                <svg className="kerf-lqt-g kerf-lqt-sun" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.2" fill="currentColor" />
                  <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
                  </g>
                </svg>
                <svg className="kerf-lqt-g kerf-lqt-moon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" fill="currentColor" />
                </svg>
              </>
            )}
            {glyph === 'mark' && (
              <>
                <svg className="kerf-lqt-g kerf-lqt-off" viewBox="0 0 24 24" aria-hidden="true">
                  <circle
                    cx="12"
                    cy="12"
                    r="5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  />
                </svg>
                <svg className="kerf-lqt-g kerf-lqt-on" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 6.5v11"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </svg>
              </>
            )}
          </span>
        </button>
      </div>
    </>
  )
}
