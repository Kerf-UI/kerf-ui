<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createFlickeringGrid, type FlickeringGridOptions } from './flickering-grid.core'
  import { flickeringGridStyles } from './flickering-grid.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<FlickeringGridOptions> & { class?: string }

  let {
    squareSize = 4,
    gridGap = 6,
    flickerChance = 0.3,
    color = 'currentColor',
    maxOpacity = 0.3,
    width,
    height,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let grid: ReturnType<typeof createFlickeringGrid> | undefined
  const options = $derived({ squareSize, gridGap, flickerChance, color, maxOpacity, width, height })

  onMount(() => {
    grid = createFlickeringGrid(root!, options)
    return () => grid?.destroy()
  })

  $effect(() => grid?.update(options))
</script>

<div bind:this={root} class={flickeringGridStyles({ class: className })} {...rest}></div>
