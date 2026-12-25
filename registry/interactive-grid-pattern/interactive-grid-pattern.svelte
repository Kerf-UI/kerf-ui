<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { interactiveGridPatternStyles } from './interactive-grid-pattern.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height' | 'class'> & {
    /** Width of one square in pixels. */
    width?: number
    /** Height of one square in pixels. */
    height?: number
    /** Number of squares across and down, as [columns, rows]. */
    squares?: readonly [number, number]
    /** Classes for every square, such as `hover:fill-primary`. */
    squaresClassName?: string
    class?: string
  }

  let {
    width = 40,
    height = 40,
    squares = [24, 24],
    squaresClassName,
    class: className,
    ...rest
  }: Props = $props()

  const columns = $derived(squares[0])
  const rows = $derived(squares[1])
  const styles = interactiveGridPatternStyles()
  const squareClass = $derived(styles.square({ class: squaresClassName }))
</script>

<svg
  width={width * columns}
  height={height * rows}
  class={styles.root({ class: className })}
  {...rest}
>
  {#each { length: columns * rows }, index (index)}
    <rect
      x={(index % columns) * width}
      y={Math.floor(index / columns) * height}
      {width}
      {height}
      class={squareClass}
    />
  {/each}
</svg>
