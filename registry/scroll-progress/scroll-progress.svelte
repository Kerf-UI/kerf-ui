<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createScrollProgress, type ScrollProgressOptions } from './scroll-progress.core'
  import { scrollProgressStyles } from './scroll-progress.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<ScrollProgressOptions> & { class?: string }

  let { container = 'window', class: className, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  let bar: ReturnType<typeof createScrollProgress> | undefined

  onMount(() => {
    bar = createScrollProgress(root!, { container })
    return () => bar?.destroy()
  })

  $effect(() => bar?.update({ container }))
</script>

<div
  bind:this={root}
  aria-hidden="true"
  class={scrollProgressStyles({
    position: container === 'window' ? 'window' : 'sticky',
    class: className,
  })}
  {...rest}
></div>
