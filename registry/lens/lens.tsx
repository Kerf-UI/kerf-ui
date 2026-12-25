'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createLens, type LensOptions } from './lens.core'
import { lensStyles } from './lens.styles'

export type LensProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<LensOptions> & {
    children: React.ReactNode
    /** Name announced for the zoomable region. */
    label?: string
  }

/**
 * Magnifies whatever it wraps, in a round lens that follows the pointer. With the keyboard,
 * focus it and use the arrow keys; Escape hides the lens.
 */
export function Lens({
  zoomFactor = 1.8,
  lensSize = 160,
  position,
  defaultPosition,
  label = 'Zoomable area',
  className,
  children,
  ...props
}: LensProps) {
  if (zoomFactor < 1) throw new Error('Lens: zoomFactor must be at least 1')
  const root = useRef<HTMLDivElement>(null)
  const lens = useRef<ReturnType<typeof createLens>>(null)
  const options = { zoomFactor, lensSize, position, defaultPosition }
  const styles = lensStyles()

  useEffect(() => {
    const instance = createLens(root.current!, options)
    lens.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => lens.current?.update(options))

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      tabIndex={0}
      className={styles.root({ className })}
      {...props}
    >
      {children}
      <div className={styles.layer()} aria-hidden="true" inert>
        <div className={styles.zoomed()}>{children}</div>
      </div>
      <div className={styles.rim()} aria-hidden="true" />
    </div>
  )
}
