'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createParticles, type ParticlesOptions } from './particles.core'
import { particlesStyles } from './particles.styles'

export type ParticlesProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  Partial<ParticlesOptions>

/** A field of drifting dots that lean toward the pointer. Pauses off screen and under reduced motion. */
export function Particles({
  quantity = 100,
  staticity = 50,
  ease = 50,
  size = 0.4,
  color = 'currentColor',
  vx = 0,
  vy = 0,
  accent = 0.03,
  className,
  ...props
}: ParticlesProps) {
  const root = useRef<HTMLDivElement>(null)
  const particles = useRef<ReturnType<typeof createParticles>>(null)
  const options = { quantity, staticity, ease, size, color, vx, vy, accent }

  useEffect(() => {
    const instance = createParticles(root.current!, options)
    particles.current = instance
    return () => instance.destroy()
    // why: the field is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => particles.current?.update(options))

  return <div ref={root} aria-hidden="true" className={particlesStyles({ className })} {...props} />
}
