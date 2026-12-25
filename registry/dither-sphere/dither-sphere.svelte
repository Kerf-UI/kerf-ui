<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { ditherSphereShader, type DitherSphereOptions } from './dither-sphere.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    DitherSphereOptions & { class?: string; children?: Snippet }

  let { pixel, size, texture, speed, color, background, resolution, interactive, ...rest }: Props =
    $props()

  const shader = $derived(
    ditherSphereShader({ pixel, size, texture, speed, color, background, resolution, interactive }),
  )
</script>

<Shader {...rest} {...shader} />
