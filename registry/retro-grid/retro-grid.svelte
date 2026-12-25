<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createRetroGrid, type RetroGridOptions } from './retro-grid.core'
  import { retroGridStyles } from './retro-grid.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<RetroGridOptions> & {
      /** Opacity of the whole grid, from 0 to 1. */
      opacity?: number
      class?: string
    }

  let {
    angle = 65,
    cellSize = 60,
    opacity = 0.5,
    color = 'var(--muted-foreground)',
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let grid: ReturnType<typeof createRetroGrid> | undefined
  const options = $derived({ angle, cellSize, color })

  onMount(() => {
    grid = createRetroGrid(root!, options)
    return () => grid?.destroy()
  })

  $effect(() => grid?.update(options))
</script>

<div
  bind:this={root}
  class={retroGridStyles({ class: className })}
  style="{style ?? ''};opacity:{opacity}"
  {...rest}
></div>
