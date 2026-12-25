<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { lineTunnelShader, type LineTunnelOptions } from './line-tunnel.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    LineTunnelOptions & { class?: string; children?: Snippet }

  let {
    rings,
    spokes,
    twist,
    lineWidth,
    speed,
    color,
    background,
    resolution,
    interactive,
    ...rest
  }: Props = $props()

  const shader = $derived(
    lineTunnelShader({
      rings,
      spokes,
      twist,
      lineWidth,
      speed,
      color,
      background,
      resolution,
      interactive,
    }),
  )
</script>

<Shader {...rest} {...shader} />
