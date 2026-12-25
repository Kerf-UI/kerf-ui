'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createSmoothCursor,
  type SmoothCursorOptions,
  type SpringConfig,
} from './smooth-cursor.core'
import { smoothCursorStyles } from './smooth-cursor.styles'

export type SmoothCursorProps = ComponentProps<'div'> & {
  /** Spring of the position. Rotation and scale use their own, stiffer springs. */
  springConfig?: Partial<SpringConfig>
  /** Take over the whole page instead of the parent element. */
  global?: boolean
}

/**
 * A cursor that follows the pointer on a spring and turns toward where it is going.
 * Place it inside the element it should cover. Off for touch screens and reduced motion.
 */
export function SmoothCursor({
  springConfig,
  global,
  children,
  className,
  ...props
}: SmoothCursorProps) {
  const root = useRef<HTMLDivElement>(null)
  const cursor = useRef<ReturnType<typeof createSmoothCursor>>(null)
  const options: SmoothCursorOptions = { springConfig, global }
  const { root: rootClass, arrow } = smoothCursorStyles()

  useEffect(() => {
    const instance = createSmoothCursor(root.current!, options)
    cursor.current = instance
    return () => instance.destroy()
    // why: the cursor is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => cursor.current?.update(options))

  return (
    <div ref={root} aria-hidden="true" className={rootClass({ className })} {...props}>
      {children ?? (
        <svg width="25" height="27" viewBox="0 0 50 54" fill="none" className={arrow()}>
          <path
            d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
            strokeWidth="2.25825"
          />
        </svg>
      )}
    </div>
  )
}
