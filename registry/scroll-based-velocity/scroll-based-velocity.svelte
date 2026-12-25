<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createScrollVelocityRow, type ScrollVelocityOptions } from './scroll-based-velocity.core'
  import { scrollVelocityStyles } from './scroll-based-velocity.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<ScrollVelocityOptions> & {
      /** Space between two repeats of the content. Any CSS length. */
      gap?: string
      /** Fades the row out at both ends. */
      fade?: boolean
      class?: string
      children?: Snippet
    }

  let {
    baseVelocity = 60,
    direction = 1,
    scrollReactivity = true,
    gap = '2rem',
    fade = true,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let row: ReturnType<typeof createScrollVelocityRow> | undefined
  const options = $derived({ baseVelocity, direction, scrollReactivity })
  const styles = $derived(scrollVelocityStyles({ fade }))

  onMount(() => {
    row = createScrollVelocityRow(root!, options)
    return () => row?.destroy()
  })

  $effect(() => row?.update(options))
</script>

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  <div data-scroll-velocity-track="" class={styles.track()}>
    <div data-scroll-velocity-block="" class={styles.block()} style:padding-inline-end={gap}>
      {@render children?.()}
    </div>
  </div>
</div>
