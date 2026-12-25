'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createPressWeightText, type PressWeightTextOptions } from './press-weight-text.core'
import { pressWeightTextStyles, stylesheet } from './press-weight-text.styles'

export type PressWeightTextProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<PressWeightTextOptions>

/** Press and hold on a word: the letters under the pointer grow heavier and sink, like ink soaking into paper, and slowly recover once you let go. */
export function PressWeightText({
  text = 'Pressure',
  min = 200,
  max = 700,
  spread = 1.6,
  rate = 2.2,
  className,
  ...props
}: PressWeightTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const display = useRef<HTMLSpanElement>(null)
  const engine = useRef<ReturnType<typeof createPressWeightText>>(null)
  const options = { text, min, max, spread, rate }
  const styles = pressWeightTextStyles()

  useEffect(() => {
    const instance = createPressWeightText(root.current!, display.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  return (
    <div
      ref={root}
      role="img"
      aria-label={`${text}. Press and hold to add weight.`}
      tabIndex={0}
      className={styles.root({ className })}
      {...props}
    >
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span ref={display} className={styles.display()} />
    </div>
  )
}
