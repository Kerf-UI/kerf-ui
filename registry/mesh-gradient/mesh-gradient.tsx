'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { meshGradientShader, type MeshGradientOptions } from './mesh-gradient.core'

export type MeshGradientProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> &
  MeshGradientOptions

/** A slow mesh gradient: four colours blended through domain-warped noise, with film grain. */
export function MeshGradient({
  colors,
  speed,
  warp,
  grain,
  resolution,
  ...props
}: MeshGradientProps) {
  return <Shader {...props} {...meshGradientShader({ colors, speed, warp, grain, resolution })} />
}
