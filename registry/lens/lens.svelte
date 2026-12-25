<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createLens, type LensOptions } from './lens.core'
  import { lensStyles } from './lens.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<LensOptions> & {
      class?: string
      children: Snippet
      /** Name announced for the zoomable region. */
      label?: string
    }

  let {
    zoomFactor = 1.8,
    lensSize = 160,
    position,
    defaultPosition,
    label = 'Zoomable area',
    class: className,
    children,
    ...rest
  }: Props = $props()

  $effect.pre(() => {
    if (zoomFactor < 1) throw new Error('Lens: zoomFactor must be at least 1')
  })

  let root = $state<HTMLDivElement>()
  let lens: ReturnType<typeof createLens> | undefined
  const options = $derived({ zoomFactor, lensSize, position, defaultPosition })
  const styles = lensStyles()

  onMount(() => {
    lens = createLens(root!, options)
    return () => lens?.destroy()
  })

  $effect(() => lens?.update(options))
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (why: the arrow keys move the lens, so the area takes focus) -->
<div
  bind:this={root}
  role="group"
  aria-label={label}
  tabindex="0"
  class={styles.root({ class: className })}
  {...rest}
>
  {@render children()}
  <div class={styles.layer()} aria-hidden="true" inert>
    <div class={styles.zoomed()}>{@render children()}</div>
  </div>
  <div class={styles.rim()} aria-hidden="true"></div>
</div>
