<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { SVGAttributes } from 'svelte/elements'
  import { createAnimatedGrid } from './animated-grid-pattern.core'
  import { animatedGridPatternStyles } from './animated-grid-pattern.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height' | 'x' | 'y' | 'class'> & {
    /** Cell width in pixels. */
    width?: number
    /** Cell height in pixels. */
    height?: number
    /** Horizontal offset of the grid in pixels. */
    x?: number
    /** Vertical offset of the grid in pixels. */
    y?: number
    /** Dash length of the grid lines in pixels. 0 for solid lines. */
    strokeDasharray?: number
    /** How many squares are lit at any time. */
    numSquares?: number
    /** Highest opacity a square reaches, from 0 to 1. */
    maxOpacity?: number
    /** Seconds a square takes to fade in, and again to fade out. */
    duration?: number
    /** Seconds a square stays lit between the two fades. */
    repeatDelay?: number
    class?: string
  }

  let {
    width = 40,
    height = 40,
    x = -1,
    y = -1,
    strokeDasharray = 0,
    numSquares = 50,
    maxOpacity = 0.5,
    duration = 4,
    repeatDelay = 0.5,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = `grid-${uid}`
  let group = $state<SVGGElement>()
  let grid: ReturnType<typeof createAnimatedGrid> | undefined
  const options = $derived({ width, height, numSquares, maxOpacity, duration, repeatDelay })

  onMount(() => {
    grid = createAnimatedGrid(group!, options)
    return () => grid?.destroy()
  })

  $effect(() => grid?.update(options))
</script>

<svg aria-hidden="true" class={animatedGridPatternStyles({ class: className })} {...rest}>
  <defs>
    <pattern {id} {width} {height} patternUnits="userSpaceOnUse" {x} {y}>
      <path d="M.5 {height}V.5H{width}" fill="none" stroke-dasharray={strokeDasharray} />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#{id})" />
  <g bind:this={group} transform="translate({x} {y})"></g>
</svg>
