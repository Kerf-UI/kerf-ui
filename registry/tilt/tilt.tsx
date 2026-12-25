'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createTilt } from './tilt.core'
import { tiltStyles } from './tilt.styles'

export type TiltProps = ComponentProps<'div'> & {
  /** Largest angle, in degrees, reached at the edge of the card. */
  rotation?: number
  /** Lifts the edge away from the pointer instead of toward it. */
  reverse?: boolean
  /** Distance of the viewer, in pixels. Smaller is more dramatic. */
  perspective?: number
  /** A soft white highlight that follows the pointer across the card. */
  glare?: boolean
  /** Stiffness of the spring. */
  stiffness?: number
  /** Damping of the spring. Lower bounces more. */
  damping?: number
}

/**
 * A card that tilts in 3D toward the pointer and settles back on a spring. Touch and keyboard
 * users, and anyone who prefers reduced motion, get a still card. Children may use
 * `translateZ` to float above it.
 */
export function Tilt({
  rotation = 10,
  reverse = false,
  perspective = 900,
  glare = false,
  stiffness = 170,
  damping = 16,
  className,
  children,
  ...props
}: TiltProps) {
  const root = useRef<HTMLDivElement>(null)
  const tilt = useRef<ReturnType<typeof createTilt>>(null)
  const options = { rotation, reverse, perspective, stiffness, damping }
  const styles = tiltStyles()

  useEffect(() => {
    const instance = createTilt(root.current!, options)
    tilt.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => tilt.current?.update(options))

  return (
    <div ref={root} className={styles.root({ className })} {...props}>
      <div className={styles.inner()}>
        {children}
        {glare && <div className={styles.glare()} aria-hidden="true" data-kerf-tilt-glare="" />}
      </div>
    </div>
  )
}
