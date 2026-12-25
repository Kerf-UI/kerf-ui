'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createMagnetic, type MagneticOptions } from './magnetic.core'
import { magneticStyles } from './magnetic.styles'

export type MagneticProps = ComponentProps<'div'> & Partial<MagneticOptions>

/**
 * Wraps any element and pulls it toward the pointer while the pointer is within `range`, then lets
 * it spring back. Magnetics nest: each one measures its own resting centre.
 */
export function Magnetic({
  intensity = 0.5,
  range = 120,
  actionArea = 'self',
  stiffness = 200,
  damping = 14,
  className,
  children,
  ...props
}: MagneticProps) {
  const root = useRef<HTMLDivElement>(null)
  const magnetic = useRef<ReturnType<typeof createMagnetic>>(null)
  const options = { intensity, range, actionArea, stiffness, damping }

  useEffect(() => {
    const instance = createMagnetic(root.current!, options)
    magnetic.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => magnetic.current?.update(options))

  return (
    <div ref={root} className={magneticStyles({ className })} {...props}>
      {children}
    </div>
  )
}
