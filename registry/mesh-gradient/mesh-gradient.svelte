<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { meshGradientShader, type MeshGradientOptions } from './mesh-gradient.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    MeshGradientOptions & { class?: string; children?: Snippet }

  let { colors, speed, warp, grain, resolution, ...rest }: Props = $props()

  const shader = $derived(meshGradientShader({ colors, speed, warp, grain, resolution }))
</script>

<Shader {...rest} {...shader} />
