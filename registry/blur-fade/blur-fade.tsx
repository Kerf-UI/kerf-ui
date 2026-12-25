'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createBlurFade, type BlurFadeOptions } from './blur-fade.core'
import { blurFadeStyles, blurFadeVars, stylesheet, type BlurFadeLook } from './blur-fade.styles'

export type BlurFadeProps = ComponentProps<'div'> & Partial<BlurFadeLook> & Partial<BlurFadeOptions>

/** Fades its children in out of a blur, on mount or when they scroll into view. */
export function BlurFade({
  delay = 0,
  duration = 0.6,
  offset = 12,
  direction = 'down',
  blur = '8px',
  inView = false,
  inViewMargin = '-50px',
  once = true,
  className,
  style,
  children,
  ...props
}: BlurFadeProps) {
  const root = useRef<HTMLDivElement>(null)
  const fade = useRef<ReturnType<typeof createBlurFade>>(null)
  const options = { inView, inViewMargin, once }

  useEffect(() => {
    const instance = createBlurFade(root.current!, options)
    fade.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => fade.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="medium">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        data-state="hidden"
        className={blurFadeStyles({ class: className })}
        style={
          {
            ...blurFadeVars({ delay, duration, offset, direction, blur }),
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </>
  )
}
