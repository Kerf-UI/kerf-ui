'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createNumberTicker,
  formatNumber,
  tickerRange,
  type NumberTickerOptions,
} from './number-ticker.core'
import { numberTickerStyles } from './number-ticker.styles'

export type NumberTickerProps = Omit<ComponentProps<'span'>, 'children'> &
  Pick<NumberTickerOptions, 'value'> &
  Partial<Omit<NumberTickerOptions, 'value'>>

/** A number that counts to its value once it scrolls into view. Tabular figures, formatted with Intl. */
export function NumberTicker({
  value,
  startValue = 0,
  direction = 'up',
  delay = 0,
  decimalPlaces = 0,
  locale = 'en-US',
  className,
  ...props
}: NumberTickerProps) {
  const visible = useRef<HTMLSpanElement>(null)
  const ticker = useRef<ReturnType<typeof createNumberTicker>>(null)
  const options = { value, startValue, direction, delay, decimalPlaces, locale }
  const { from, to } = tickerRange(options)
  const styles = numberTickerStyles()

  useEffect(() => {
    const instance = createNumberTicker(visible.current!, options)
    ticker.current = instance
    return () => instance.destroy()
    // why: the ticker is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => ticker.current?.update(options))

  return (
    <span className={styles.root({ className })} {...props}>
      <span className={styles.sr()}>{formatNumber(to, decimalPlaces, locale)}</span>
      <span ref={visible} className={styles.digits()} aria-hidden="true">
        {formatNumber(from, decimalPlaces, locale)}
      </span>
    </span>
  )
}
