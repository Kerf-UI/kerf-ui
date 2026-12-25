<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { sunPrintShader, type SunPrintOptions } from './sun-print.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    SunPrintOptions & {
      class?: string
      /** Describes the photo. Without it the surface is decorative. */
      alt?: string
    }

  let {
    src,
    alt,
    exposure,
    paper,
    shadow,
    highlight,
    resolution,
    onLoad,
    onError,
    ...rest
  }: Props = $props()

  const shader = $derived(
    sunPrintShader({ src, exposure, paper, shadow, highlight, resolution, onLoad, onError }),
  )
</script>

<Shader role={alt ? 'img' : undefined} aria-label={alt} {...rest} {...shader} />
