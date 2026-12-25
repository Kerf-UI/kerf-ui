<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { highlightsPath, tilePath, type HexagonDirection } from './hexagon-pattern.core'
  import { hexagonPatternStyles } from './hexagon-pattern.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'x' | 'y' | 'class'> & {
    /** Radius of a hexagon, centre to vertex, in pixels. */
    radius?: number
    /** Space between neighbouring hexagons, in pixels. The radius stays the same. */
    gap?: number
    /** Horizontal offset of the pattern. */
    x?: number
    /** Vertical offset of the pattern. */
    y?: number
    /** "horizontal" for flat-top hexagons, "vertical" for pointy-top ones. */
    direction?: HexagonDirection
    /** SVG dash pattern for the outlines, such as "4 2". */
    strokeDasharray?: string
    /** Hexagons to fill, as [column, row]. */
    hexagons?: readonly (readonly [number, number])[]
    class?: string
  }

  let {
    radius = 40,
    gap = 0,
    x = -1,
    y = -1,
    strokeDasharray = '0',
    direction = 'horizontal',
    hexagons,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = `hex-${uid}`
  const tile = $derived(tilePath(radius, direction, gap, strokeDasharray))
</script>

<svg aria-hidden="true" class={hexagonPatternStyles({ class: className })} {...rest}>
  <defs>
    <pattern {id} width={tile.tileW} height={tile.tileH} patternUnits="userSpaceOnUse" {x} {y}>
      <path d={tile.d} fill="none" stroke-dasharray={strokeDasharray} />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#{id})" stroke="none" />
  {#if hexagons?.length}
    <path
      d={highlightsPath(hexagons, radius, direction, gap)}
      transform="translate({x} {y})"
      stroke-width="0"
    />
  {/if}
</svg>
