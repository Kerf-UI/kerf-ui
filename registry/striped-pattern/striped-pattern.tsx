// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useId, type ComponentProps } from 'react'
import { stripePath } from './striped-pattern.core'
import { stripedPatternStyles } from './striped-pattern.styles'

export type StripedPatternProps = Omit<ComponentProps<'svg'>, 'width' | 'height'> & {
  /** Which way the stripes lean. */
  direction?: 'left' | 'right'
  /** Tile width in pixels. */
  width?: number
  /** Tile height in pixels. */
  height?: number
}

/** Diagonal stripes that fill their nearest positioned parent. Pure SVG: no JavaScript runs. */
export function StripedPattern({
  direction = 'left',
  width = 10,
  height = 10,
  className,
  ...props
}: StripedPatternProps) {
  const id = `stripes-${useId().replace(/\W/g, '')}`

  return (
    <svg aria-hidden="true" className={stripedPatternStyles({ className })} {...props}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse">
          <path d={stripePath(direction, width, height)} stroke="currentColor" fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
