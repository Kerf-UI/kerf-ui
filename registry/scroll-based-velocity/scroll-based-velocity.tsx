'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createScrollVelocityRow, type ScrollVelocityOptions } from './scroll-based-velocity.core'
import { scrollVelocityStyles } from './scroll-based-velocity.styles'

export type ScrollVelocityRowProps = ComponentProps<'div'> &
  Partial<ScrollVelocityOptions> & {
    /** Space between two repeats of the content. Any CSS length. */
    gap?: string
    /** Fades the row out at both ends. */
    fade?: boolean
  }

/** A row of content that drifts sideways and speeds up, or turns around, as the page scrolls. */
export function ScrollVelocityRow({
  baseVelocity = 60,
  direction = 1,
  scrollReactivity = true,
  gap = '2rem',
  fade = true,
  className,
  children,
  ...props
}: ScrollVelocityRowProps) {
  const root = useRef<HTMLDivElement>(null)
  const row = useRef<ReturnType<typeof createScrollVelocityRow>>(null)
  const options = { baseVelocity, direction, scrollReactivity }
  const { root: rootClass, track, block } = scrollVelocityStyles({ fade })

  useEffect(() => {
    const instance = createScrollVelocityRow(root.current!, options)
    row.current = instance
    return () => instance.destroy()
    // why: the row is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => row.current?.update(options))

  return (
    <div ref={root} className={rootClass({ className })} {...props}>
      <div data-scroll-velocity-track="" className={track()}>
        <div data-scroll-velocity-block="" className={block()} style={{ paddingInlineEnd: gap }}>
          {children}
        </div>
      </div>
    </div>
  )
}
