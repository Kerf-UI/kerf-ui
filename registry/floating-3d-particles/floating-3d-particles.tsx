'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createFloating3DParticles,
  type Floating3DParticlesOptions,
} from './floating-3d-particles.core'
import { floating3DParticlesStyles } from './floating-3d-particles.styles'

export type Floating3DParticlesProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  Partial<Floating3DParticlesOptions>

/** A cloud of particles that rotates in perspective and drifts upward. Pauses off screen and under reduced motion. */
export function Floating3DParticles({
  quantity = 400,
  color = 'currentColor',
  size = 5,
  opacity = 0.3,
  drift = 0.8,
  depth = 0.5,
  accent = 0.03,
  className,
  ...props
}: Floating3DParticlesProps) {
  const root = useRef<HTMLDivElement>(null)
  const cloud = useRef<ReturnType<typeof createFloating3DParticles>>(null)
  const options = { quantity, color, size, opacity, drift, depth, accent }

  useEffect(() => {
    const instance = createFloating3DParticles(root.current!, options)
    cloud.current = instance
    return () => instance.destroy()
    // why: the cloud is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => cloud.current?.update(options))

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={floating3DParticlesStyles({ className })}
      {...props}
    />
  )
}
