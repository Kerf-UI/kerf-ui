'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { grainFogShader, type GrainFogOptions } from './grain-fog.core'

export type GrainFogProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & GrainFogOptions

/** Drifting layered fog with film grain, for hero backgrounds. Children sit above it. */
export function GrainFog({
  speed,
  density,
  grain,
  color,
  background,
  resolution,
  ...props
}: GrainFogProps) {
  return (
    <Shader
      {...props}
      {...grainFogShader({ speed, density, grain, color, background, resolution })}
    />
  )
}
