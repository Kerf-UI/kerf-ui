'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import { createCoolMode, type CoolModeOptions } from './cool-mode.core'
import { coolModeStyles, stylesheet } from './cool-mode.styles'

export type CoolModeProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** The element that throws the particles. Any content works. */
  children: ReactNode
  /** What the particles look like and how fast they move. */
  options?: CoolModeOptions
}

/** Wraps any element so that pressing it throws particles. One shared animation loop, idle when no particle is left. */
export function CoolMode({ children, options, className, ...props }: CoolModeProps) {
  const root = useRef<HTMLSpanElement>(null)
  const effect = useRef<ReturnType<typeof createCoolMode>>(null)

  useEffect(() => {
    const instance = createCoolMode(root.current!, options)
    effect.current = instance
    return () => instance.destroy()
    // why: the listeners are attached once; later option changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => effect.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <span ref={root} className={coolModeStyles({ className })} {...props}>
        {children}
      </span>
    </>
  )
}
