'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { curlSmokeShader, type CurlSmokeOptions } from './curl-smoke.core'

export type CurlSmokeProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & CurlSmokeOptions

/** Plumes of smoke rising and curling through a divergence-free noise field. */
export function CurlSmoke({
  plumes,
  swirl,
  speed,
  color,
  background,
  resolution,
  interactive,
  ...props
}: CurlSmokeProps) {
  return (
    <Shader
      {...props}
      {...curlSmokeShader({ plumes, swirl, speed, color, background, resolution, interactive })}
    />
  )
}
