// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useId, type ComponentProps } from 'react'
import { noiseTextureStyles } from './noise-texture.styles'

export type NoiseTextureProps = ComponentProps<'svg'> & {
  /** Base frequency of the noise. Higher values give finer grain. */
  frequency?: number
  /** Octaves of the noise. More octaves add detail at smaller scales. */
  octaves?: number
  /** Contrast of the noise, as the slope applied to each channel. */
  slope?: number
  /** Opacity of the noise layer. */
  noiseOpacity?: number
}

/** Film grain that fills its nearest positioned parent, made by an SVG filter. No JavaScript runs. */
export function NoiseTexture({
  frequency = 0.4,
  octaves = 6,
  slope = 0.15,
  noiseOpacity = 0.6,
  className,
  ...props
}: NoiseTextureProps) {
  const filterId = `noise-${useId().replace(/\W/g, '')}`

  return (
    <svg aria-hidden="true" className={noiseTextureStyles({ className })} {...props}>
      <filter id={filterId}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency={frequency}
          numOctaves={octaves}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="linear" slope={slope} />
          <feFuncG type="linear" slope={slope} />
          <feFuncB type="linear" slope={slope} />
        </feComponentTransfer>
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} opacity={noiseOpacity} />
    </svg>
  )
}
