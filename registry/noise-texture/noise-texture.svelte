<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { noiseTextureStyles } from './noise-texture.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'class'> & {
    /** Base frequency of the noise. Higher values give finer grain. */
    frequency?: number
    /** Octaves of the noise. More octaves add detail at smaller scales. */
    octaves?: number
    /** Contrast of the noise, as the slope applied to each channel. */
    slope?: number
    /** Opacity of the noise layer. */
    noiseOpacity?: number
    class?: string
  }

  let {
    frequency = 0.4,
    octaves = 6,
    slope = 0.15,
    noiseOpacity = 0.6,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const filterId = `noise-${uid}`
</script>

<svg aria-hidden="true" class={noiseTextureStyles({ class: className })} {...rest}>
  <filter id={filterId}>
    <feTurbulence
      type="fractalNoise"
      baseFrequency={frequency}
      numOctaves={octaves}
      stitchTiles="stitch"
    />
    <feColorMatrix type="saturate" values="0" />
    <feComponentTransfer>
      <feFuncR type="linear" {slope} />
      <feFuncG type="linear" {slope} />
      <feFuncB type="linear" {slope} />
    </feComponentTransfer>
  </filter>
  <rect width="100%" height="100%" filter="url(#{filterId})" opacity={noiseOpacity} />
</svg>
