<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { curlSmokeShader, type CurlSmokeOptions } from './curl-smoke.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    CurlSmokeOptions & { class?: string; children?: Snippet }

  let { plumes, swirl, speed, color, background, resolution, interactive, ...rest }: Props =
    $props()

  const shader = $derived(
    curlSmokeShader({ plumes, swirl, speed, color, background, resolution, interactive }),
  )
</script>

<Shader {...rest} {...shader} />
