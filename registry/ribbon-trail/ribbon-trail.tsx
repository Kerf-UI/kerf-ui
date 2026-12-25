'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createRibbonTrail, type RibbonTrailOptions } from './ribbon-trail.core'
import { ribbonTrailStyles } from './ribbon-trail.styles'

export type RibbonTrailProps = Omit<ComponentProps<'div'>, 'color'> &
  Partial<RibbonTrailOptions> & {
    /** CSS background of the area. Transparent by default. */
    background?: string
  }

/** A ribbon that follows the pointer, or flies a figure-eight when it is away. Content sits on top. */
export function RibbonTrail({
  color,
  width = 22,
  length = 34,
  autopilot = true,
  background = 'transparent',
  className,
  style,
  children,
  ...props
}: RibbonTrailProps) {
  const stage = useRef<HTMLDivElement>(null)
  const trail = useRef<ReturnType<typeof createRibbonTrail>>(null)
  const options = { color, width, length, autopilot }
  const { base, stage: stageClass, content } = ribbonTrailStyles()

  useEffect(() => {
    const instance = createRibbonTrail(stage.current!, options)
    trail.current = instance
    return () => instance.destroy()
    // why: the ribbon is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => trail.current?.update(options))

  return (
    <div className={base({ className })} style={{ background, ...style }} {...props}>
      <div ref={stage} className={stageClass()} />
      {children && <div className={content()}>{children}</div>}
    </div>
  )
}
