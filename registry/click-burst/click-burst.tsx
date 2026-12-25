'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createClickBurst, type ClickBurstOptions } from './click-burst.core'
import { clickBurstStyles, stylesheet } from './click-burst.styles'

export type ClickBurstProps = ComponentProps<'div'> & Partial<ClickBurstOptions>

/** Every click throws a ring of short strokes from the exact point. They fly, shrink and vanish, swept the way the pointer was moving. */
export function ClickBurst({
  rays = 10,
  reach = 46,
  autoplay = false,
  followMotion = true,
  color,
  className,
  children,
  ...props
}: ClickBurstProps) {
  const root = useRef<HTMLDivElement>(null)
  const effect = useRef<ReturnType<typeof createClickBurst>>(null)
  const options = { rays, reach, autoplay, followMotion, color }

  useEffect(() => {
    const instance = createClickBurst(root.current!, options)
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
      <div ref={root} className={clickBurstStyles({ className })} {...props}>
        {children}
      </div>
    </>
  )
}
