'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createTypingAnimation } from './typing-animation.core'
import { stylesheet, typingAnimationStyles } from './typing-animation.styles'

export type TypingAnimationProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** A single text to type. Use `words` for several. */
  children?: string
  /** Several texts, typed and deleted one after the other. */
  words?: string[]
  /** The element to render. */
  as?: 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
  /** Time to type one character, in milliseconds. */
  typeSpeed?: number
  /** Time to delete one character, in milliseconds. Half of `typeSpeed` by default. */
  deleteSpeed?: number
  /** Wait before typing starts, in milliseconds. */
  delay?: number
  /** Time a finished word stays before it is deleted, in milliseconds. */
  pauseDelay?: number
  /** Start over after the last word instead of stopping on it. */
  loop?: boolean
  /** Wait for the text to scroll into view. */
  startOnView?: boolean
  /** Show the cursor. */
  showCursor?: boolean
  /** Blink the cursor while nothing is typed. */
  blinkCursor?: boolean
  /** Shape of the cursor. */
  cursorStyle?: 'line' | 'block' | 'underscore'
}

/** Types its text one character at a time, with a CSS cursor. Several words can loop. */
export function TypingAnimation({
  children,
  words,
  as = 'span',
  typeSpeed = 80,
  deleteSpeed,
  delay = 0,
  pauseDelay = 1500,
  loop = false,
  startOnView = true,
  showCursor = true,
  blinkCursor = true,
  cursorStyle = 'line',
  className,
  ...props
}: TypingAnimationProps) {
  // why: one intrinsic type stands for the whole union, so props and ref type-check.
  const Tag = as as 'span'
  const root = useRef<HTMLSpanElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const typing = useRef<ReturnType<typeof createTypingAnimation>>(null)
  const list = words ?? (children ? [children] : [])
  const options = {
    words: list,
    typeSpeed,
    deleteSpeed: deleteSpeed ?? typeSpeed / 2,
    delay,
    pauseDelay,
    loop,
    startOnView,
  }
  const styles = typingAnimationStyles()

  useEffect(() => {
    const instance = createTypingAnimation(root.current!, text.current!, options)
    typing.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => typing.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Tag
        ref={root}
        className={styles.root({ className: `kerf-ty ${className ?? ''}` })}
        data-cursor={cursorStyle}
        data-blink={blinkCursor}
        {...props}
      >
        <span className={styles.sr()}>{list.join(', ')}</span>
        <span ref={text} className="kerf-ty-text" aria-hidden="true" />
        {showCursor && <span className="kerf-ty-cursor" aria-hidden="true" />}
      </Tag>
    </>
  )
}
