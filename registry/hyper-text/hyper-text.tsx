'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { DEFAULT_CHARACTER_SET, createHyperText, type HyperTextOptions } from './hyper-text.core'
import { hyperTextStyles } from './hyper-text.styles'

export type HyperTextProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<Omit<HyperTextOptions, 'text'>> & {
    /** The text to scramble and settle. */
    children: string
    /** The element to render. */
    as?: 'div' | 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
  }

/** Text that scrambles into place letter by letter, on load, on view or when you hover it. */
export function HyperText({
  children,
  as = 'div',
  duration = 800,
  delay = 0,
  startOnView = false,
  animateOnHover = true,
  characterSet = DEFAULT_CHARACTER_SET,
  className,
  ...props
}: HyperTextProps) {
  // why: one intrinsic type stands for the whole union, so props and ref type-check.
  const Tag = as as 'div'
  const root = useRef<HTMLDivElement>(null)
  const display = useRef<HTMLSpanElement>(null)
  const hyper = useRef<ReturnType<typeof createHyperText>>(null)
  const options = { text: children, duration, delay, startOnView, animateOnHover, characterSet }
  const styles = hyperTextStyles()

  useEffect(() => {
    const instance = createHyperText(root.current!, display.current!, options)
    hyper.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => hyper.current?.update(options))

  return (
    <Tag ref={root} className={styles.root({ className })} {...props}>
      <span className={styles.sr()}>{children}</span>
      <span ref={display} className={styles.display()} aria-hidden="true">
        {children}
      </span>
    </Tag>
  )
}
