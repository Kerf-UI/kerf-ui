'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createInkBleed, type InkBleedOptions } from './ink-bleed.core'
import { inkBleedStyles } from './ink-bleed.styles'

export type InkBleedProps = Omit<ComponentProps<'div'>, 'color'> & InkBleedOptions

/** Drops of ink soaking into paper, with rough fibrous edges and a darker drying rim. Click, or press Enter, to drop more. */
export function InkBleed({
  interval,
  size,
  life,
  interactive = true,
  speed,
  color,
  background,
  resolution,
  className,
  children,
  ...props
}: InkBleedProps) {
  const root = useRef<HTMLDivElement>(null)
  const ink = useRef<ReturnType<typeof createInkBleed>>(null)
  const options: InkBleedOptions = {
    interval,
    size,
    life,
    interactive,
    speed,
    color,
    background,
    resolution,
  }
  const styles = inkBleedStyles()

  useEffect(() => {
    const instance = createInkBleed(root.current!, options)
    ink.current = instance
    return () => instance.destroy()
    // why: the canvas is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => ink.current?.update(options))

  return (
    <div
      ref={root}
      data-slot="ink-bleed"
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? 'button' : undefined}
      aria-label={interactive ? 'Ink on paper. Press Enter to drop more ink.' : undefined}
      className={styles.root({ className })}
      {...props}
    >
      {children != null && <div className={styles.content()}>{children}</div>}
    </div>
  )
}
