<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createGlobeScene, defaultMarkers, type GlobeOptions } from './globe.core'
  import { globeStyles } from './globe.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<GlobeOptions> & { class?: string }

  let {
    markers = defaultMarkers,
    arcs = [],
    baseColor = 'var(--muted)',
    mapColor = 'var(--muted-foreground)',
    markerColor = 'var(--foreground)',
    arcColor = 'var(--primary)',
    speed = 0.18,
    theta = 0.3,
    mapSamples = 16000,
    draggable = true,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let scene: ReturnType<typeof createGlobeScene> | undefined
  const options = $derived({
    markers,
    arcs,
    baseColor,
    mapColor,
    markerColor,
    arcColor,
    speed,
    theta,
    mapSamples,
    draggable,
  })

  onMount(() => {
    scene = createGlobeScene(root!, options)
    return () => scene?.destroy()
  })

  $effect(() => scene?.update(options))
</script>

<div bind:this={root} class={globeStyles({ class: className })} {...rest}></div>
