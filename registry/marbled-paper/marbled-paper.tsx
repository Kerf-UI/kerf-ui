'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { marbledPaperShader, type MarbledPaperOptions } from './marbled-paper.core'

export type MarbledPaperProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> &
  MarbledPaperOptions

/** Marbled endpaper in a fragment shader: bands of colour combed and folded into feathered loops. Move the pointer to swirl it. */
export function MarbledPaper({
  colors,
  bands,
  speed,
  swirl,
  interactive,
  resolution,
  ...props
}: MarbledPaperProps) {
  return (
    <Shader
      {...props}
      {...marbledPaperShader({ colors, bands, speed, swirl, interactive, resolution })}
    />
  )
}
