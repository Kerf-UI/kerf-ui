<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import Shader from '../shader/shader.svelte'
  import { halftoneNoiseShader, type HalftoneNoiseOptions } from './halftone-noise.core'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'onload' | 'onerror'> &
    HalftoneNoiseOptions & { class?: string; children?: Snippet }

  let { spacing, angle, speed, scale, density, ink, paper, resolution, ...rest }: Props = $props()

  const shader = $derived(
    halftoneNoiseShader({ spacing, angle, speed, scale, density, ink, paper, resolution }),
  )
</script>

<Shader {...rest} {...shader} />
