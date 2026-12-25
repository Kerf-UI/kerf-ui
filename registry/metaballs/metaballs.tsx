'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { metaballsShader, type MetaballsOptions } from './metaballs.core'

export type MetaballsProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & MetaballsOptions

/** Soft clay spheres that drift and melt into each other, raymarched from a smooth-union distance field. */
export function Metaballs({
  count,
  blend,
  bands,
  speed,
  color,
  background,
  resolution,
  interactive,
  ...props
}: MetaballsProps) {
  return (
    <Shader
      {...props}
      {...metaballsShader({
        count,
        blend,
        bands,
        speed,
        color,
        background,
        resolution,
        interactive,
      })}
    />
  )
}
