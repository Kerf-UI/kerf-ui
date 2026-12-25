<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { stripePath } from './striped-pattern.core'
  import { stripedPatternStyles } from './striped-pattern.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height' | 'class'> & {
    /** Which way the stripes lean. */
    direction?: 'left' | 'right'
    /** Tile width in pixels. */
    width?: number
    /** Tile height in pixels. */
    height?: number
    class?: string
  }

  let { direction = 'left', width = 10, height = 10, class: className, ...rest }: Props = $props()

  const uid = $props.id()
  const id = `stripes-${uid}`
</script>

<svg aria-hidden="true" class={stripedPatternStyles({ class: className })} {...rest}>
  <defs>
    <pattern {id} {width} {height} patternUnits="userSpaceOnUse">
      <path d={stripePath(direction, width, height)} stroke="currentColor" fill="none" />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#{id})" />
</svg>
