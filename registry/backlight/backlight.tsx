// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useId, type ComponentProps } from 'react'
import { backlightFilter, backlightStyles } from './backlight.styles'

export type BacklightProps = ComponentProps<'div'> & {
  /** Blur radius of the glow, in pixels. */
  blur?: number
  /** How vivid the glow is compared with the content. */
  saturation?: number
  /** Opacity of the glow, from 0 to 1. */
  glow?: number
}

/** Lights the content from behind with a blurred, over-saturated copy of itself. */
export function Backlight({
  blur = 24,
  saturation = 3,
  glow = 0.9,
  className,
  children,
  ...props
}: BacklightProps) {
  const id = 'kerf-backlight-' + useId().replace(/[^a-z0-9]/gi, '')
  const f = backlightFilter(blur, saturation, glow)
  const styles = backlightStyles()

  return (
    <div className={styles.root({ className })} {...props}>
      <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
        <filter
          id={id}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation={f.blur} result="blurred" />
          <feColorMatrix
            in="blurred"
            type="saturate"
            values={String(f.saturation)}
            result="vivid"
          />
          <feComponentTransfer in="vivid" result="glow">
            <feFuncA type="linear" slope={f.glow} />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="glow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      <div className={styles.content()} style={{ filter: `url(#${id})` }}>
        {children}
      </div>
    </div>
  )
}
