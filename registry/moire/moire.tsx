'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { moireShader, type MoireOptions } from './moire.core'

export type MoireProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & MoireOptions

/** Two fine line screens laid over each other. */
export function Moire({
  pattern,
  spacing,
  weight,
  speed,
  color,
  background,
  resolution,
  interactive,
  ...props
}: MoireProps) {
  return (
    <Shader
      {...props}
      {...moireShader({
        pattern,
        spacing,
        weight,
        speed,
        color,
        background,
        resolution,
        interactive,
      })}
    />
  )
}
