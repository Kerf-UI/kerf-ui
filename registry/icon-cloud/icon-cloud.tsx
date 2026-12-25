'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { createIconCloud, type IconCloudItem } from './icon-cloud.core'
import { glyphs } from './icon-cloud.icons'
import { iconCloudStyles } from './icon-cloud.styles'

export type { IconCloudItem } from './icon-cloud.core'

export type IconCloudProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Inline SVG (drawn in `color`) or picture URLs, one per icon. Twenty line icons when left out. */
  items?: IconCloudItem[]
  /** Colour of the SVG icons. Any CSS colour, theme variables included. */
  color?: string
  /** Fill of the disc behind each icon. */
  tileColor?: string
  /** Outline of the disc. */
  borderColor?: string
  /** Width of one icon in pixels. Follows the size of the cloud when left out. */
  iconSize?: number
  /** Shows the pause button. */
  showControl?: boolean
}

/** A sphere of icons: drag it, hover to steer it, click an icon to bring it forward. */
export function IconCloud({
  items = glyphs,
  color = 'var(--foreground)',
  tileColor = 'var(--card)',
  borderColor = 'var(--border)',
  iconSize,
  showControl = true,
  className,
  ...props
}: IconCloudProps) {
  const root = useRef<HTMLDivElement>(null)
  const cloud = useRef<ReturnType<typeof createIconCloud>>(null)
  const [paused, setPaused] = useState(false)
  const options = {
    items,
    color,
    tileColor,
    borderColor,
    iconSize,
    paused,
    onPausedChange: setPaused,
  }
  const { root: rootClass, control } = iconCloudStyles()

  useEffect(() => {
    const instance = createIconCloud(root.current!, options)
    cloud.current = instance
    return () => instance.destroy()
    // why: the cloud is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => cloud.current?.update(options))

  return (
    <div ref={root} className={rootClass({ className })} {...props}>
      {showControl ? (
        <button
          type="button"
          className={control()}
          aria-label={paused ? 'Play the animation' : 'Pause the animation'}
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
            {paused ? (
              <path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z" />
            ) : (
              <path d="M7 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 0h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
            )}
          </svg>
        </button>
      ) : null}
    </div>
  )
}
