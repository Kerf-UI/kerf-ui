'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { lineTunnelShader, type LineTunnelOptions } from './line-tunnel.core'

export type LineTunnelProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & LineTunnelOptions

/** An endless tunnel drawn only in thin rings and rails, flying forward and bending toward the pointer. */
export function LineTunnel({
  rings,
  spokes,
  twist,
  lineWidth,
  speed,
  color,
  background,
  resolution,
  interactive,
  ...props
}: LineTunnelProps) {
  return (
    <Shader
      {...props}
      {...lineTunnelShader({
        rings,
        spokes,
        twist,
        lineWidth,
        speed,
        color,
        background,
        resolution,
        interactive,
      })}
    />
  )
}
