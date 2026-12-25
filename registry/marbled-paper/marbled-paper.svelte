<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { marbledPaperShader, type MarbledPaperOptions } from './marbled-paper.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    MarbledPaperOptions & { class?: string; children?: Snippet }

  let { colors, bands, speed, swirl, interactive, resolution, ...rest }: Props = $props()

  const shader = $derived(
    marbledPaperShader({ colors, bands, speed, swirl, interactive, resolution }),
  )
</script>

<Shader {...rest} {...shader} />
