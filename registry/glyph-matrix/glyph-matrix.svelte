<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createGlyphMatrix, type GlyphMatrixOptions } from './glyph-matrix.core'
  import { glyphMatrixStyles } from './glyph-matrix.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<GlyphMatrixOptions> & { class?: string }

  let {
    glyphs = '01·•+*/\\<>=',
    cellSize = 14,
    mutationRate = 0.04,
    interval = 90,
    fadeBottom = 0.6,
    color = 'currentColor',
    accent = true,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let matrix: ReturnType<typeof createGlyphMatrix> | undefined
  const options = $derived({ glyphs, cellSize, mutationRate, interval, fadeBottom, color, accent })

  onMount(() => {
    matrix = createGlyphMatrix(root!, options)
    return () => matrix?.destroy()
  })

  $effect(() => matrix?.update(options))
</script>

<div bind:this={root} class={glyphMatrixStyles({ class: className })} {...rest}></div>
