'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { liquidMetalShader, type LiquidMetalOptions } from './liquid-metal.core'

export type LiquidMetalProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> &
  LiquidMetalOptions

/** Chrome that pours slowly and twists around the pointer. */
export function LiquidMetal({
  speed,
  scale,
  light,
  shadow,
  interactive,
  resolution,
  ...props
}: LiquidMetalProps) {
  return (
    <Shader
      {...props}
      {...liquidMetalShader({ speed, scale, light, shadow, interactive, resolution })}
    />
  )
}
