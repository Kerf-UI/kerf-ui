<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { crtShader, type CrtOptions } from './crt.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror' | 'color'> &
    CrtOptions & {
      /** Describes the picture shown on the tube. */
      alt?: string
      class?: string
      children?: Snippet
    }

  let {
    src,
    alt,
    curvature,
    scanline,
    scanlineStrength,
    flicker,
    tint,
    background,
    ...rest
  }: Props = $props()

  const shader = $derived(
    crtShader({ src, curvature, scanline, scanlineStrength, flicker, tint, background }),
  )
</script>

<Shader
  {...rest}
  {...shader}
  role={src && alt ? 'img' : undefined}
  aria-label={src && alt ? alt : undefined}
/>
