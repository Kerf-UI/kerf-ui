'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { ditherSphereShader, type DitherSphereOptions } from './dither-sphere.core'

export type DitherSphereProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> &
  DitherSphereOptions

/** A slowly turning sphere printed in one-bit ordered dither, lit by a lamp that follows the pointer. */
export function DitherSphere({
  pixel,
  size,
  texture,
  speed,
  color,
  background,
  resolution,
  interactive,
  ...props
}: DitherSphereProps) {
  return (
    <Shader
      {...props}
      {...ditherSphereShader({
        pixel,
        size,
        texture,
        speed,
        color,
        background,
        resolution,
        interactive,
      })}
    />
  )
}
