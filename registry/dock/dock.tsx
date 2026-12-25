'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { createDock } from './dock.core'
import { dockStyles, type DockVariants } from './dock.styles'

export type DockProps = ComponentProps<'div'> & {
  /** Resting size of an icon, in pixels. */
  iconSize?: number
  /** Size of the icon under the pointer, in pixels. */
  iconMagnification?: number
  /** How far from an icon's centre the magnification fades out, in pixels. */
  iconDistance?: number
  /** Keep every icon at its resting size and highlight the hovered one instead. */
  disableMagnification?: boolean
  /** Where icons sit when they grow: against the top, the middle or the bottom of the dock. */
  direction?: NonNullable<DockVariants['direction']>
}

/** A row of icons that swell as the pointer or keyboard focus comes near. Put `DockIcon`s inside. */
export function Dock({
  iconSize = 40,
  iconMagnification = 60,
  iconDistance = 140,
  disableMagnification = false,
  direction = 'middle',
  className,
  style,
  ...props
}: DockProps) {
  const root = useRef<HTMLDivElement>(null)
  const dock = useRef<ReturnType<typeof createDock>>(null)
  const options = {
    size: iconSize,
    magnification: iconMagnification,
    distance: iconDistance,
    disabled: disableMagnification,
  }

  useEffect(() => {
    const instance = createDock(root.current!, options)
    dock.current = instance
    return () => instance.destroy()
    // why: the dock is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => dock.current?.update(options))

  const { root: rootClass } = dockStyles({ direction })

  return (
    <div
      ref={root}
      className={rootClass({ className })}
      style={
        {
          '--dock-base': `${iconSize}px`,
          '--dock-size': `${iconSize}px`,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
}
