<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTransitionPanel } from './transition-panel.core'
  import { transitionPanelStyles, type TransitionPreset } from './transition-panel.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** One snippet per panel. */
    panels: Snippet[]
    /** Index of the panel to show. */
    activeIndex: number
    /** How panels swap. */
    preset?: TransitionPreset
    /** Length of the swap, in milliseconds. */
    duration?: number
    class?: string
  }

  let {
    panels,
    activeIndex,
    preset = 'slide',
    duration = 520,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let engine: ReturnType<typeof createTransitionPanel> | undefined
  const options = $derived({ index: activeIndex, preset, duration })
  // why: `hidden` is rendered once and never changes in Svelte, so the engine owns it afterwards.
  const initial = (() => activeIndex)()

  onMount(() => {
    engine = createTransitionPanel(root!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<div bind:this={root} class={transitionPanelStyles({ class: className })} {...rest}>
  {#each panels as panel, i (i)}
    <div data-panel="" hidden={i !== initial}>
      {@render panel()}
    </div>
  {/each}
</div>
