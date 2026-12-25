<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDither, type DitherOptions, type DitherSource } from './dither.core'
  import { ditherStyles } from './dither.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    DitherSource &
    Partial<Omit<DitherOptions, 'pattern' | 'src' | 'shader'>> & { class?: string }

  let {
    pattern = 'horizon',
    src,
    shader,
    colors,
    matrix,
    dotSize = 1,
    intensity = 0.75,
    speed = 1,
    fps = 30,
    interactive = false,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let dither: ReturnType<typeof createDither> | undefined
  const options = $derived<DitherOptions>({
    pattern,
    src,
    shader,
    colors,
    matrix,
    dotSize,
    intensity,
    speed,
    fps,
    interactive,
  })

  onMount(() => {
    dither = createDither(root!, options)
    return () => dither?.destroy()
  })

  $effect(() => dither?.update(options))
</script>

<div
  bind:this={root}
  data-slot="dither"
  aria-hidden="true"
  class={ditherStyles({ class: className })}
  {...rest}
></div>
