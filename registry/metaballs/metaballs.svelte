<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { metaballsShader, type MetaballsOptions } from './metaballs.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    MetaballsOptions & { class?: string; children?: Snippet }

  let { count, blend, bands, speed, color, background, resolution, interactive, ...rest }: Props =
    $props()

  const shader = $derived(
    metaballsShader({ count, blend, bands, speed, color, background, resolution, interactive }),
  )
</script>

<Shader {...rest} {...shader} />
