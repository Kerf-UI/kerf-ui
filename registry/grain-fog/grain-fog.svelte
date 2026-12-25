<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { grainFogShader, type GrainFogOptions } from './grain-fog.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    GrainFogOptions & { class?: string; children?: Snippet }

  let { speed, density, grain, color, background, resolution, ...rest }: Props = $props()

  const shader = $derived(grainFogShader({ speed, density, grain, color, background, resolution }))
</script>

<Shader {...rest} {...shader} />
