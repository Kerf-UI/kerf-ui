'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createCellWake, type CellWakeOptions } from './cell-wake.core'
import { cellWakeStyles } from './cell-wake.styles'

export type CellWakeProps = Omit<ComponentProps<'div'>, 'color'> &
  Partial<CellWakeOptions> & {
    /** Any CSS colour behind the cells. Transparent by default. */
    background?: string
  }

/** A grid that lights up where the pointer passes and cools through four tones. Pauses off screen and under reduced motion. */
export function CellWake({
  idle = true,
  cell = 22,
  fade = 0.9,
  mode = 'solid',
  color = 'var(--foreground)',
  background = 'transparent',
  className,
  style,
  children,
  ...props
}: CellWakeProps) {
  const root = useRef<HTMLDivElement>(null)
  const wake = useRef<ReturnType<typeof createCellWake>>(null)
  const options = { idle, cell, fade, mode, color }
  const { base, content } = cellWakeStyles()

  useEffect(() => {
    const instance = createCellWake(root.current!, options)
    wake.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => wake.current?.update(options))

  return (
    <div ref={root} className={base({ className })} style={{ background, ...style }} {...props}>
      {children && <div className={content()}>{children}</div>}
    </div>
  )
}
