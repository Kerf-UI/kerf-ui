'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { shaderStyles } from '../shader/shader.styles'
import { createFlutedProof, type FlutedProofOptions } from './fluted-proof.core'

export type FlutedProofProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError' | 'children'> &
  FlutedProofOptions & {
    /** Describes the photo. Without it the surface is decorative. */
    alt?: string
  }

/** A photo seen through fluted glass: 22 vertical flutes that bend it, split its colours at the edges and catch a glint. Drag sideways to tilt it. */
export function FlutedProof({
  src,
  alt,
  angle,
  ground,
  onAngleChange,
  resolution,
  onLoad,
  onError,
  className,
  ...props
}: FlutedProofProps) {
  const root = useRef<HTMLDivElement>(null)
  const proof = useRef<ReturnType<typeof createFlutedProof>>(null)
  const options: FlutedProofOptions = {
    src,
    angle,
    ground,
    onAngleChange,
    resolution,
    onLoad,
    onError,
  }

  useEffect(() => {
    const instance = createFlutedProof(root.current!, options)
    proof.current = instance
    return () => instance.destroy()
    // why: the canvas is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => proof.current?.update(options))

  return (
    <div
      ref={root}
      data-slot="fluted-proof"
      role={alt ? 'img' : undefined}
      aria-label={alt}
      className={shaderStyles().root({ className })}
      {...props}
    />
  )
}
