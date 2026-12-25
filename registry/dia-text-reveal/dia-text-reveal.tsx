'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { createDiaTextReveal, type DiaTextRevealOptions } from './dia-text-reveal.core'
import { diaGradient, diaTextRevealStyles, stylesheet } from './dia-text-reveal.styles'

export type DiaTextRevealProps = Omit<ComponentProps<'span'>, 'children' | 'color' | 'onChange'> &
  Partial<Omit<DiaTextRevealOptions, 'texts' | 'onChange'>> & {
    /** The text to reveal. Several strings take turns when `repeat` is on. */
    text: string | string[]
    /** Colours of the band that sweeps across, left to right. Any CSS colour. */
    colors?: string[]
    /** Colour of the text once revealed. */
    textColor?: string
  }

/** Text wiped in by a band of colour that sweeps across it, in the style of the Dia browser. */
export function DiaTextReveal({
  text,
  colors = ['var(--highlight)', 'var(--primary)', 'var(--foreground)'],
  textColor = 'var(--foreground)',
  duration = 1.5,
  delay = 0,
  repeat = false,
  repeatDelay = 0.5,
  startOnView = true,
  once = true,
  fixedWidth = false,
  className,
  style,
  ...props
}: DiaTextRevealProps) {
  const texts = Array.isArray(text) ? text : [text]
  const root = useRef<HTMLSpanElement>(null)
  const reveal = useRef<ReturnType<typeof createDiaTextReveal>>(null)
  const [active, setActive] = useState(0)
  const options = {
    texts,
    duration,
    delay,
    repeat,
    repeatDelay,
    startOnView,
    once,
    fixedWidth,
    onChange: setActive,
  }

  useEffect(() => {
    const instance = createDiaTextReveal(root.current!, options)
    reveal.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => reveal.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span
        ref={root}
        className={diaTextRevealStyles({ multi: texts.length > 1, className })}
        style={{ backgroundImage: diaGradient(colors, textColor), ...style }}
        {...props}
      >
        {texts[active] ?? texts[0]}
      </span>
    </>
  )
}
