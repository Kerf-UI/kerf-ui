'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createMagneticCursorText,
  type MagneticCursorTextOptions,
} from './magnetic-cursor-text.core'
import { magneticCursorTextStyles, stylesheet } from './magnetic-cursor-text.styles'

export type MagneticCursorTextProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<MagneticCursorTextOptions>

/** A big headline whose letters lean towards (or shy away from) the pointer on springs, swelling or thinning their weight as it passes. */
export function MagneticCursorText({
  text = 'Pull me closer',
  radius = 180,
  strength = 22,
  mode = 'attract',
  className,
  ...props
}: MagneticCursorTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const display = useRef<HTMLSpanElement>(null)
  const engine = useRef<ReturnType<typeof createMagneticCursorText>>(null)
  const options = { text, radius, strength, mode }
  const styles = magneticCursorTextStyles()

  useEffect(() => {
    const instance = createMagneticCursorText(root.current!, display.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  return (
    <div ref={root} className={styles.root({ className })} {...props}>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <p className={styles.line()}>
        <span className={styles.sr()}>{text}</span>
        <span ref={display} aria-hidden="true" />
      </p>
    </div>
  )
}
