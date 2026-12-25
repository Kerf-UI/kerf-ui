<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { cellPath, squaresPath } from './grid-pattern.core'
  import { gridPatternStyles } from './grid-pattern.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height' | 'x' | 'y' | 'class'> & {
    /** Cell width in pixels. */
    width?: number
    /** Cell height in pixels. */
    height?: number
    /** Horizontal offset of the grid in pixels. */
    x?: number
    /** Vertical offset of the grid in pixels. */
    y?: number
    /** Cells to fill, as [column, row]. */
    squares?: readonly (readonly [number, number])[]
    /** SVG dash pattern for the lines, such as "4 2". */
    strokeDasharray?: string
    class?: string
  }

  let {
    width = 40,
    height = 40,
    x = -1,
    y = -1,
    strokeDasharray = '0',
    squares,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = `grid-${uid}`
</script>

<svg aria-hidden="true" class={gridPatternStyles({ class: className })} {...rest}>
  <defs>
    <pattern {id} {width} {height} patternUnits="userSpaceOnUse" {x} {y}>
      <path d={cellPath(width, height)} fill="none" stroke-dasharray={strokeDasharray} />
    </pattern>
  </defs>
  <rect width="100%" height="100%" stroke-width="0" fill="url(#{id})" />
  {#if squares?.length}
    <path d={squaresPath(squares, width, height, x, y)} stroke-width="0" />
  {/if}
</svg>
