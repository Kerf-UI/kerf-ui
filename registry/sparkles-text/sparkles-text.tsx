'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createSparklesText, type SparklesTextOptions } from './sparkles-text.core'
import { defaultColors, sparklesTextStyles, stylesheet } from './sparkles-text.styles'

export type SparklesTextProps = ComponentProps<'span'> & Partial<SparklesTextOptions>

/** Text with stars that twinkle over it, one after another. */
export function SparklesText({
  count = 10,
  colors = defaultColors,
  className,
  children,
  ...props
}: SparklesTextProps) {
  const { root, layer } = sparklesTextStyles()
  const layerRef = useRef<HTMLSpanElement>(null)
  const sparkles = useRef<ReturnType<typeof createSparklesText>>(null)
  const options = { count, colors }

  useEffect(() => {
    const instance = createSparklesText(layerRef.current!, options)
    sparkles.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => sparkles.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span className={root({ className })} {...props}>
        <span ref={layerRef} className={layer()} aria-hidden="true" />
        {children}
      </span>
    </>
  )
}
