'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createWordRotate } from './word-rotate.core'
import { stylesheet, wordRotateStyles } from './word-rotate.styles'

export type WordRotateProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** The words to rotate through. */
  words: string[]
  /** Time each word stays, in milliseconds. */
  duration?: number
}

/** Swaps a word for the next one at a steady pace, sliding each in from above. */
export function WordRotate({ words, duration = 2500, className, ...props }: WordRotateProps) {
  const root = useRef<HTMLSpanElement>(null)
  const rotate = useRef<ReturnType<typeof createWordRotate>>(null)
  const key = words.join('\u0000')
  const styles = wordRotateStyles()

  useEffect(() => {
    const instance = createWordRotate(root.current!, { duration })
    rotate.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => rotate.current?.update({ duration }))
  useEffect(() => rotate.current?.reset(), [key])

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span ref={root} className={styles.root({ className })} {...props}>
        <span className={styles.sr()}>{words.join(', ')}</span>
        {words.map((word, i) => (
          <span
            key={`${i}-${word}`}
            data-word=""
            data-state={i === 0 ? 'active' : 'idle'}
            aria-hidden="true"
          >
            {word}
          </span>
        ))}
      </span>
    </>
  )
}
