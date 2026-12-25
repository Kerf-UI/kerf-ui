<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDotGlow } from './dot-pattern.core'
  import { dotPatternStyles } from './dot-pattern.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Horizontal spacing between dots, in pixels. */
    width?: number
    /** Vertical spacing between dots, in pixels. */
    height?: number
    /** Horizontal offset of the whole pattern. */
    x?: number
    /** Vertical offset of the whole pattern. */
    y?: number
    /** Horizontal offset of a dot inside its cell. */
    cx?: number
    /** Vertical offset of a dot inside its cell. */
    cy?: number
    /** Radius of a dot. */
    cr?: number
    /** Dots pulse with random timing. Drawn on a canvas instead of SVG. */
    glow?: boolean
    /** With `glow`: the share of dots (0 to 1) that glow in the primary colour. */
    accent?: number
    class?: string
  }

  let {
    width = 16,
    height = 16,
    x = 0,
    y = 0,
    cx = 1,
    cy = 1,
    cr = 1,
    glow = false,
    accent = 0.03,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = `dots-${uid}`
  let root = $state<HTMLDivElement>()
  let grid: ReturnType<typeof createDotGlow> | undefined
  const options = $derived({ width, height, x, y, cx, cy, cr, accent })

  $effect(() => {
    if (!root || !glow) return
    const instance = createDotGlow(
      root,
      untrack(() => options),
    )
    grid = instance
    return () => {
      instance.destroy()
      grid = undefined
    }
  })

  $effect(() => grid?.update(options))
</script>

<div bind:this={root} aria-hidden="true" class={dotPatternStyles({ class: className })} {...rest}>
  {#if !glow}
    <svg class="size-full">
      <defs>
        <pattern {id} {width} {height} patternUnits="userSpaceOnUse" {x} {y}>
          <circle {cx} {cy} r={cr} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#{id})" />
    </svg>
  {/if}
</div>
