<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createPixelImage, type PixelImageOptions } from './pixel-image.core'
  import { pixelImageStyles } from './pixel-image.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Pick<PixelImageOptions, 'src'> &
    Partial<Omit<PixelImageOptions, 'src'>> & { class?: string }

  let {
    src,
    alt = '',
    grid = '6x4',
    grayscaleAnimation = true,
    pixelFadeInDuration = 1000,
    maxAnimationDelay = 1200,
    colorRevealDelay = 1300,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let image: ReturnType<typeof createPixelImage> | undefined
  const options = $derived({
    src,
    alt,
    grid,
    grayscaleAnimation,
    pixelFadeInDuration,
    maxAnimationDelay,
    colorRevealDelay,
  })

  onMount(() => {
    image = createPixelImage(root!, options)
    return () => image?.destroy()
  })

  $effect(() => image?.update(options))
</script>

<div bind:this={root} class={pixelImageStyles().root({ class: className })} {...rest}></div>
