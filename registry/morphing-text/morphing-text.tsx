'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useId, useRef, type ComponentProps } from 'react'
import { createMorphingText } from './morphing-text.core'
import { morphingTextStyles, stylesheet } from './morphing-text.styles'

export type MorphingTextProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The texts to melt through, in order, looping. */
  texts: string[]
  /** Time one text takes to melt into the next, in seconds. */
  morphTime?: number
  /** Time a text rests before the next morph, in seconds. */
  cooldownTime?: number
}

/** One text melts into the next, like liquid. An SVG threshold filter does the melting. */
export function MorphingText({
  texts,
  morphTime = 1.5,
  cooldownTime = 0.5,
  className,
  style,
  ...props
}: MorphingTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const morph = useRef<ReturnType<typeof createMorphingText>>(null)
  const filterId = `kerf-mt-${useId().replace(/\W/g, '')}`
  const options = { texts, morphTime, cooldownTime }
  const styles = morphingTextStyles()

  useEffect(() => {
    const instance = createMorphingText(root.current!, options)
    morph.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => morph.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={styles.root({ className })}
        style={{ filter: `url(#${filterId}) blur(0.6px)`, ...style }}
        {...props}
      >
        <span className={styles.sr()}>{texts.join(', ')}</span>
        <span data-morph="from" aria-hidden="true" />
        <span data-morph="to" aria-hidden="true" />
        {texts.map((text, i) => (
          <span key={i} data-size="" aria-hidden="true">
            {text}
          </span>
        ))}
        <svg className="pointer-events-none absolute size-0" aria-hidden="true" focusable="false">
          <defs>
            <filter id={filterId}>
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"
              />
            </filter>
          </defs>
        </svg>
      </div>
    </>
  )
}
