'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createPendulumType, type PendulumTypeOptions } from './pendulum-type.core'
import { pendulumTypeStyles, stylesheet } from './pendulum-type.styles'

export type PendulumTypeProps = Omit<ComponentProps<'div'>, 'children' | 'color'> &
  Partial<PendulumTypeOptions> & {
    /** A small line under the headline. */
    caption?: string
    /** Show the threads and rails. */
    threads?: boolean
    /** Font size; any CSS length. */
    fontSize?: string
    /** Headline colour; defaults to the theme foreground. */
    color?: string
  }

/**
 * A headline whose letters hang from threads like a row of pendulums. A gust passes through every
 * few seconds and sets them swinging one after another; brushing past a letter with the pointer
 * nudges it and its neighbours.
 */
export function PendulumType({
  text = 'Kerf UI',
  caption,
  interval = 6,
  stagger = 0.075,
  swing = 16,
  interactive = true,
  threads = true,
  fontSize = 'clamp(2.4rem, 12vw, 4.75rem)',
  color,
  className,
  style,
  ...props
}: PendulumTypeProps) {
  const root = useRef<HTMLDivElement>(null)
  const display = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof createPendulumType>>(null)
  const options = { text, interval, stagger, swing, interactive }
  const styles = pendulumTypeStyles()

  useEffect(() => {
    const instance = createPendulumType(root.current!, display.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  return (
    <div
      ref={root}
      className={styles.root({ className })}
      data-threads={threads ? '' : undefined}
      style={color ? { color, ...style } : style}
      {...props}
    >
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <p className={styles.sr()}>{text}</p>
      <div ref={display} className={styles.line()} style={{ fontSize }} aria-hidden="true" />
      {caption ? <p className={styles.caption()}>{caption}</p> : null}
    </div>
  )
}
