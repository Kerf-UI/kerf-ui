<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { moireShader, type MoireOptions } from './moire.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    MoireOptions & { class?: string; children?: Snippet }

  let {
    pattern,
    spacing,
    weight,
    speed,
    color,
    background,
    resolution,
    interactive,
    ...rest
  }: Props = $props()

  const shader = $derived(
    moireShader({ pattern, spacing, weight, speed, color, background, resolution, interactive }),
  )
</script>

<Shader {...rest} {...shader} />
