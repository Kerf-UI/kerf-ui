'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createOrbit } from './orbiting-circles.core'
import { orbitingCirclesStyles, stylesheet } from './orbiting-circles.styles'

export type OrbitingCirclesProps = ComponentProps<'div'> & {
  /** Orbit the other way. */
  reverse?: boolean
  /** Seconds for one full turn. */
  duration?: number
  /** Radius of the orbit, in pixels. */
  radius?: number
  /** Draw the orbit as a thin circle. */
  path?: boolean
  /** Width and height given to every item, in pixels. */
  iconSize?: number
}

/**
 * Spreads its children around a circle and turns them, keeping each upright.
 * Place it in a `relative` parent: the orbit is centred in it.
 */
export function OrbitingCircles({
  reverse = false,
  duration = 20,
  radius = 160,
  path = true,
  iconSize = 30,
  className,
  style,
  children,
  ...props
}: OrbitingCirclesProps) {
  const root = useRef<HTMLDivElement>(null)
  const styles = orbitingCirclesStyles()

  useEffect(() => {
    // The core watches the children itself, so it is created once.
    const orbit = createOrbit(root.current!)
    return () => orbit.destroy()
  }, [])

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={styles.root({ className })}
        data-reverse={reverse || undefined}
        style={
          {
            '--orbit-radius': `${radius}px`,
            '--orbit-duration': `${duration}s`,
            '--orbit-size': `${iconSize}px`,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {path && (
          <svg
            data-orbit-ring
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <circle className={styles.ring()} cx="50%" cy="50%" r={radius} />
          </svg>
        )}
        {children}
      </div>
    </>
  )
}
