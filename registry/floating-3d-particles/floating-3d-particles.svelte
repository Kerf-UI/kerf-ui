<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createFloating3DParticles,
    type Floating3DParticlesOptions,
  } from './floating-3d-particles.core'
  import { floating3DParticlesStyles } from './floating-3d-particles.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<Floating3DParticlesOptions> & { class?: string }

  let {
    quantity = 400,
    color = 'currentColor',
    size = 5,
    opacity = 0.3,
    drift = 0.8,
    depth = 0.5,
    accent = 0.03,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let cloud: ReturnType<typeof createFloating3DParticles> | undefined
  const options = $derived({ quantity, color, size, opacity, drift, depth, accent })

  onMount(() => {
    cloud = createFloating3DParticles(root!, options)
    return () => cloud?.destroy()
  })

  $effect(() => cloud?.update(options))
</script>

<div
  bind:this={root}
  aria-hidden="true"
  class={floating3DParticlesStyles({ class: className })}
  {...rest}
></div>
