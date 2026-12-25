<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDock } from './dock.core'
  import { dockStyles, type DockVariants } from './dock.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Resting size of an icon, in pixels. */
    iconSize?: number
    /** Size of the icon under the pointer, in pixels. */
    iconMagnification?: number
    /** How far from an icon's centre the magnification fades out, in pixels. */
    iconDistance?: number
    /** Keep every icon at its resting size and highlight the hovered one instead. */
    disableMagnification?: boolean
    /** Where icons sit when they grow: against the top, the middle or the bottom of the dock. */
    direction?: NonNullable<DockVariants['direction']>
    class?: string
    children?: Snippet
  }

  let {
    iconSize = 40,
    iconMagnification = 60,
    iconDistance = 140,
    disableMagnification = false,
    direction = 'middle',
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let dock: ReturnType<typeof createDock> | undefined
  const options = $derived({
    size: iconSize,
    magnification: iconMagnification,
    distance: iconDistance,
    disabled: disableMagnification,
  })
  const styles = $derived(dockStyles({ direction }))

  onMount(() => {
    dock = createDock(root!, options)
    return () => dock?.destroy()
  })

  $effect(() => dock?.update(options))
</script>

<div
  bind:this={root}
  class={styles.root({ class: className })}
  style:--dock-base="{iconSize}px"
  style:--dock-size="{iconSize}px"
  {...rest}
>
  {@render children?.()}
</div>
