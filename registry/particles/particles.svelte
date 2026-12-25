<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createParticles, type ParticlesOptions } from './particles.core'
  import { particlesStyles } from './particles.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<ParticlesOptions> & { class?: string }

  let {
    quantity = 100,
    staticity = 50,
    ease = 50,
    size = 0.4,
    color = 'currentColor',
    vx = 0,
    vy = 0,
    accent = 0.03,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let particles: ReturnType<typeof createParticles> | undefined
  const options = $derived({ quantity, staticity, ease, size, color, vx, vy, accent })

  onMount(() => {
    particles = createParticles(root!, options)
    return () => particles?.destroy()
  })

  $effect(() => particles?.update(options))
</script>

<div
  bind:this={root}
  aria-hidden="true"
  class={particlesStyles({ class: className })}
  {...rest}
></div>
