'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createTextReveal } from './text-reveal.core'
import { splitWords, stylesheet, textRevealStyles } from './text-reveal.styles'

export type TextRevealProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The sentence to reveal, word by word. */
  text: string
  /** Height of the scroll track, as a multiple of the visible height. */
  length?: number
}

/**
 * A sentence that lights up word by word as you scroll. It pins itself while it
 * reveals, in the page or in the nearest scrolling container.
 */
export function TextReveal({ text, length = 2, className, ...props }: TextRevealProps) {
  const root = useRef<HTMLDivElement>(null)
  const reveal = useRef<ReturnType<typeof createTextReveal>>(null)
  const words = splitWords(text)
  const styles = textRevealStyles()

  useEffect(() => {
    const instance = createTextReveal(root.current!, { length })
    reveal.current = instance
    return () => instance.destroy()
    // why: created once; a new `length` goes through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => reveal.current?.update({ length }))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={styles.root({ className })} {...props}>
        <div className={styles.stage()}>
          <p className={styles.text()}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">
              {words.map((word, i) => (
                <span
                  key={i}
                  className="kerf-reveal-word"
                  style={{ '--i': i, '--n': words.length } as CSSProperties}
                >
                  {word}{' '}
                </span>
              ))}
            </span>
          </p>
        </div>
      </div>
    </>
  )
}
