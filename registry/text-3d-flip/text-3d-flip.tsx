'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type ElementType } from 'react'
import { createText3DFlip, type Text3DFlipOptions } from './text-3d-flip.core'
import { flipWords, stylesheet, text3dFlipStyles } from './text-3d-flip.styles'

export type Text3DFlipProps = Omit<ComponentProps<'p'>, 'children'> &
  Partial<Text3DFlipOptions> & {
    /** The text to flip. */
    text: string
    /** The element to render. */
    as?: ElementType
    /** The side the front of each letter rolls towards. */
    rotateDirection?: 'top' | 'right' | 'bottom' | 'left'
  }

/** Text whose letters roll over like cubes when the pointer enters, one after the other. */
export function Text3DFlip({
  text,
  as: Tag = 'p',
  rotateDirection = 'top',
  duration = 0.6,
  staggerDuration = 0.04,
  staggerFrom = 'first',
  className,
  ...props
}: Text3DFlipProps) {
  const root = useRef<HTMLElement>(null)
  const flip = useRef<ReturnType<typeof createText3DFlip>>(null)
  const options = { duration, staggerDuration, staggerFrom }
  const styles = text3dFlipStyles()

  useEffect(() => {
    const instance = createText3DFlip(root.current!, options)
    flip.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => flip.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Tag ref={root} className={styles.root({ className })} data-dir={rotateDirection} {...props}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {flipWords(text).map((letters, w) => (
            <span key={w}>
              {w > 0 && ' '}
              <span className={styles.word()}>
                {letters.map((letter, i) => (
                  <span key={i} className={styles.char()}>
                    <span className={styles.front()}>{letter}</span>
                    <span className={styles.back()}>{letter}</span>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      </Tag>
    </>
  )
}
