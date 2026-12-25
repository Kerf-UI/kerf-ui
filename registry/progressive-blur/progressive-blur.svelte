<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { blurLayers, progressiveBlurStyles, type Edge } from './progressive-blur.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    class?: string
    /** Which edge of the parent gets the blur. */
    position?: Edge | 'both'
    /** Height of each blurred band: any CSS length. */
    height?: string
    /** Blur radius of each layer, in pixels, from the clearest to the blurriest. */
    blurLevels?: number[]
  }

  let {
    position = 'bottom',
    height = '30%',
    blurLevels = [1, 2, 4, 8, 16, 32],
    class: className,
    ...rest
  }: Props = $props()

  const edges = $derived<Edge[]>(position === 'both' ? ['top', 'bottom'] : [position])
  const levels = $derived(blurLevels.length > 1 ? blurLevels : [0, ...blurLevels])
</script>

{#each edges as edge (edge)}
  {@const styles = progressiveBlurStyles({ edge })}
  <div aria-hidden="true" class={styles.root({ class: className })} style:height {...rest}>
    {#each blurLayers(levels, edge) as layer, i (i)}
      <div
        class={styles.layer()}
        style:inset={layer.inset}
        style:backdrop-filter={layer.blur}
        style:-webkit-backdrop-filter={layer.blur}
        style:mask-image={layer.mask}
        style:-webkit-mask-image={layer.mask}
      ></div>
    {/each}
  </div>
{/each}
