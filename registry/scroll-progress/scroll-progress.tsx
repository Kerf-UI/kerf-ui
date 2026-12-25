'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createScrollProgress, type ScrollProgressOptions } from './scroll-progress.core'
import { scrollProgressStyles } from './scroll-progress.styles'

export type ScrollProgressProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<ScrollProgressOptions>

/** A thin bar that fills as you scroll: the page by default, or any scroll container. */
export function ScrollProgress({ container = 'window', className, ...props }: ScrollProgressProps) {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<ReturnType<typeof createScrollProgress>>(null)

  useEffect(() => {
    const instance = createScrollProgress(root.current!, { container })
    bar.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => bar.current?.update({ container }))

  return (
    <div
      ref={root}
      aria-hidden="true"
      className={scrollProgressStyles({
        position: container === 'window' ? 'window' : 'sticky',
        class: className,
      })}
      {...props}
    />
  )
}
