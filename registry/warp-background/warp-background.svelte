<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { sides, stylesheet, warpBackgroundStyles, warpBeams } from './warp-background.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Distance of the viewer from the tunnel, in pixels. Lower is more dramatic. */
    perspective?: number
    /** Beams on each of the four sides. */
    beamsPerSide?: number
    /** Width of a beam and of a grid square, as a percentage of the side. */
    beamSize?: number
    /** Longest wait before a beam first appears, in seconds. */
    beamDelayMax?: number
    /** Shortest wait before a beam first appears, in seconds. */
    beamDelayMin?: number
    /** Time a beam takes to cross, in seconds. */
    beamDuration?: number
    /** Colour of the grid lines. */
    gridColor?: string
    /** Colours the beams are drawn in. Each beam picks one. */
    beamColors?: string[]
    class?: string
    children?: Snippet
  }

  let {
    perspective = 100,
    beamsPerSide = 3,
    beamSize = 5,
    beamDelayMax = 3,
    beamDelayMin = 0,
    beamDuration = 3,
    gridColor = 'var(--border)',
    beamColors = ['var(--primary)', 'var(--highlight)'],
    class: className,
    children,
    ...rest
  }: Props = $props()

  const { root, content } = warpBackgroundStyles()
  const beams = $derived(
    warpBeams({ beamsPerSide, beamSize, beamDelayMin, beamDelayMax, beamColors }),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div class={root({ class: className })} {...rest}>
  <div
    aria-hidden="true"
    class="kerf-warp"
    style:--perspective="{perspective}px"
    style:--grid-color={gridColor}
    style:--size={beamSize / 100}
  >
    {#each sides as side (side)}
      <div class="kerf-warp-face kerf-warp-{side}">
        {#each beams[side] as beam, i (i)}
          <div
            class="kerf-warp-beam"
            style:--index={beam.index}
            style:--color={beam.color}
            style:--length={beam.length}
            style:--delay="{beam.delay}s"
            style:--duration="{beamDuration}s"
          ></div>
        {/each}
      </div>
    {/each}
  </div>
  <div class={content()}>{@render children?.()}</div>
</div>
