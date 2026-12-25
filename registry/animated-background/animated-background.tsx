'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createAnimatedBackground,
  type AnimatedBackgroundOptions,
  type AnimatedBackgroundTrigger,
} from './animated-background.core'
import { animatedBackgroundStyles, stylesheet } from './animated-background.styles'

export type AnimatedBackgroundProps = Omit<ComponentProps<'div'>, 'defaultValue'> & {
  /** What moves the highlight: a click on an item, or the pointer or focus being on one. */
  trigger?: AnimatedBackgroundTrigger
  /** The selected id, when you control it (click trigger). */
  value?: string | null
  /** The id selected at the start. */
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  /** Duration of the slide, in milliseconds. */
  duration?: number
  /** Classes of the highlight: colour, radius, border. */
  highlightClassName?: string
}

/**
 * A highlight that slides between the items inside it. Mark each item with a `data-id`.
 * It measures the items, so it follows wrapping, resizing and zoom.
 */
export function AnimatedBackground({
  trigger = 'click',
  value,
  defaultValue,
  onValueChange,
  duration = 480,
  highlightClassName,
  className,
  children,
  ...props
}: AnimatedBackgroundProps) {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ReturnType<typeof createAnimatedBackground>>(null)
  const options: AnimatedBackgroundOptions = {
    trigger,
    value,
    defaultValue,
    onValueChange,
    duration,
  }
  const styles = animatedBackgroundStyles()

  useEffect(() => {
    const created = createAnimatedBackground(root.current!, options)
    instance.current = created
    return () => created.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => instance.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={styles.root({ className })} {...props}>
        {children}
        <span aria-hidden="true" className={styles.highlight({ className: highlightClassName })} />
      </div>
    </>
  )
}
