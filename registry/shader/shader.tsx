'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createShader, type ShaderHandle, type ShaderOptions } from './shader.core'
import { shaderStyles } from './shader.styles'

export type {
  ShaderFrame,
  ShaderHandle,
  ShaderOptions,
  ShaderTexture,
  ShaderValue,
} from './shader.core'

export type ShaderProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> & ShaderOptions

/**
 * Runs a GLSL fragment shader over the whole element, behind its children (or
 * above them with `overlay`). It renders at the element's size, pauses off
 * screen and holds one frame under reduced motion.
 */
export function Shader({
  fragment,
  buffer,
  uniforms,
  colors,
  textures,
  animate,
  speed,
  still,
  resolution,
  pointer,
  overlay,
  fallback,
  frame,
  onLoad,
  onError,
  className,
  children,
  ...props
}: ShaderProps) {
  const root = useRef<HTMLDivElement>(null)
  const shader = useRef<ShaderHandle>(null)
  const options: ShaderOptions = {
    fragment,
    buffer,
    uniforms,
    colors,
    textures,
    animate,
    speed,
    still,
    resolution,
    pointer,
    overlay,
    fallback,
    frame,
    onLoad,
    onError,
  }
  const styles = shaderStyles()

  useEffect(() => {
    const instance = createShader(root.current!, options)
    shader.current = instance
    return () => instance.destroy()
    // why: the canvas is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => shader.current?.update(options))

  return (
    <div ref={root} data-slot="shader" className={styles.root({ className })} {...props}>
      {children != null && <div className={styles.content()}>{children}</div>}
    </div>
  )
}
