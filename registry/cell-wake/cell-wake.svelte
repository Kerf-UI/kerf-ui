<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createCellWake, type CellWakeOptions } from './cell-wake.core'
  import { cellWakeStyles } from './cell-wake.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    Partial<CellWakeOptions> & {
      /** Any CSS colour behind the cells. Transparent by default. */
      background?: string
      class?: string
    }

  let {
    idle = true,
    cell = 22,
    fade = 0.9,
    mode = 'solid',
    color = 'var(--foreground)',
    background = 'transparent',
    class: className,
    children,
    ...rest
  }: Props = $props()

  const { base, content } = cellWakeStyles()
  let root = $state<HTMLDivElement>()
  let wake: ReturnType<typeof createCellWake> | undefined
  const options = $derived({ idle, cell, fade, mode, color })

  onMount(() => {
    wake = createCellWake(root!, options)
    return () => wake?.destroy()
  })

  $effect(() => wake?.update(options))
</script>

<div bind:this={root} class={base({ class: className })} style:background {...rest}>
  {#if children}
    <div class={content()}>{@render children()}</div>
  {/if}
</div>
