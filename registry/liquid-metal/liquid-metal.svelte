<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { liquidMetalShader, type LiquidMetalOptions } from './liquid-metal.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    LiquidMetalOptions & { class?: string; children?: Snippet }

  let { speed, scale, light, shadow, interactive, resolution, ...rest }: Props = $props()

  const shader = $derived(
    liquidMetalShader({ speed, scale, light, shadow, interactive, resolution }),
  )
</script>

<Shader {...rest} {...shader} />
