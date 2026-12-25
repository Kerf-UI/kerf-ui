<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDitherLens, type DitherLensOptions } from './dither-lens.core'
  import { ditherLensStyles } from './dither-lens.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<DitherLensOptions> & {
      /** CSS aspect ratio of the box. */
      aspectRatio?: string
      class?: string
    }

  let {
    src,
    alt = 'A valley at dusk with layered ridges and a low sun over a lake',
    palette,
    pixelSize = 3,
    algorithm = 'bayer',
    lens = true,
    lensRadius = 76,
    aspectRatio = '4 / 3',
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let instance: ReturnType<typeof createDitherLens> | undefined
  const options = $derived({ src, alt, palette, pixelSize, algorithm, lens, lensRadius })
  const styles = ditherLensStyles()

  onMount(() => {
    instance = createDitherLens(root!, options)
    return () => instance?.destroy()
  })

  $effect(() => instance?.update(options))
</script>

<div
  bind:this={root}
  class={styles.root({ class: className })}
  style:aspect-ratio={aspectRatio}
  {style}
  {...rest}
>
  <canvas data-slot="canvas" class={styles.canvas()}></canvas>
  <span data-slot="lens" aria-hidden="true" class={styles.lens()}>
    <canvas data-slot="lens-image" class={styles.image()}></canvas>
    <span data-slot="ring" class={styles.ring()}></span>
  </span>
</div>
