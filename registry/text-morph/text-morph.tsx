'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createTextMorph, type TextMorphOptions } from './text-morph.core'
import { stylesheet, textMorphStyles } from './text-morph.styles'

export type TextMorphProps = Omit<ComponentProps<'p'>, 'children'> &
  Partial<Omit<TextMorphOptions, 'text'>> & {
    /** The text to show. Change it and the letters shared with the old text slide to their new place. */
    children: string
    /** The element to render. */
    as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
  }

/**
 * Text that morphs when it changes: letters the old and the new text share slide to their new
 * place, the others fade out and in. Screen readers always get the current text.
 */
export function TextMorph({
  children,
  as = 'p',
  duration = 550,
  className,
  ...props
}: TextMorphProps) {
  // why: one intrinsic type stands for the whole union, so props and ref type-check.
  const Tag = as as 'p'
  const root = useRef<HTMLParagraphElement>(null)
  const display = useRef<HTMLSpanElement>(null)
  const morph = useRef<ReturnType<typeof createTextMorph>>(null)
  const options = { text: children, duration }
  const styles = textMorphStyles()

  useEffect(() => {
    const instance = createTextMorph(root.current!, display.current!, options)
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
      <Tag ref={root} className={styles.root({ className })} {...props}>
        <span className={styles.sr()}>{children}</span>
        <span ref={display} className={styles.display()} aria-hidden="true" />
      </Tag>
    </>
  )
}
