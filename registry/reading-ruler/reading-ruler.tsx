'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createReadingRuler, type ReadingRulerOptions } from './reading-ruler.core'
import { readingRulerStyles, stylesheet } from './reading-ruler.styles'

export type ReadingRulerProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<ReadingRulerOptions> & {
    /** The paragraph the ruler reads along. */
    text?: string
  }

const SAMPLE =
  'Most of what we call reading is really returning: the eye drifts down a line, loses its place, and climbs back up to find it. A ruler under the line has helped readers for as long as there have been long pages. This one follows the pointer and snaps to whole lines, so the paragraph stays still while the light moves. Use the arrow keys when it has focus, or leave it to sit on the line you last read, which is where it waits when you look away.'

/** A band one line tall follows the pointer, snapping to lines, and shades the lines above and below. Focus it and use the arrow keys. */
export function ReadingRuler({
  text = SAMPLE,
  dim = 0.78,
  span = 1,
  className,
  ...props
}: ReadingRulerProps) {
  const root = useRef<HTMLDivElement>(null)
  const effect = useRef<ReturnType<typeof createReadingRuler>>(null)
  const options = { dim, span }

  useEffect(() => {
    const instance = createReadingRuler(root.current!, options)
    effect.current = instance
    return () => instance.destroy()
    // why: the listeners are attached once; later option changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => effect.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        tabIndex={0}
        aria-label="Paragraph with reading ruler. Arrow keys move the ruler."
        className={readingRulerStyles({ className })}
        {...props}
      >
        <p>{text}</p>
        <div className="kerf-rr-ruler" aria-hidden="true" />
      </div>
    </>
  )
}
