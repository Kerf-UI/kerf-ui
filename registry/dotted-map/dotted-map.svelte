<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { SVGAttributes } from 'svelte/elements'
  import { buildDottedMap, type DottedMapMarker } from './dotted-map.core'
  import { dottedMapStyles, stylesheet } from './dotted-map.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'class' | 'width' | 'height'> & {
    /** Width of the map grid. The SVG itself scales to its parent. */
    width?: number
    /** Height of the map grid. Keep it half the width for the world. */
    height?: number
    /** Number of sampled dots. More is denser. */
    mapSamples?: number
    /** Places to mark, by latitude and longitude. */
    markers?: DottedMapMarker[]
    /** Colour of the dots. Any CSS colour, theme variables included. */
    dotColor?: string
    /** Colour of the markers and their pulse. */
    markerColor?: string
    dotRadius?: number
    /** Shift every other row by half a step, for a honeycomb look. */
    stagger?: boolean
    /** Pulse every marker. A marker's own `pulse` wins. */
    pulse?: boolean
    class?: string
  }

  let {
    width = 150,
    height = 75,
    mapSamples = 5000,
    markers = [],
    dotColor = 'currentColor',
    markerColor = 'var(--primary)',
    dotRadius = 0.28,
    stagger = true,
    pulse = false,
    class: className,
    ...rest
  }: Props = $props()

  const styles = dottedMapStyles()
  const map = $derived(
    buildDottedMap({ width, height, mapSamples, dotRadius, stagger, pulse, markers }),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svg
  viewBox="0 0 {width} {height}"
  class={styles.root({ class: className })}
  role="img"
  aria-hidden={rest['aria-label'] ? undefined : true}
  {...rest}
>
  <path
    d={map.dots}
    stroke={dotColor}
    stroke-width={dotRadius * 2}
    stroke-linecap="round"
    fill="none"
  />
  {#each map.markers as m, i (i)}
    <g>
      {#if m.pulse}
        <g pointer-events="none" fill="none" stroke={markerColor} stroke-width="0.3">
          <circle class={styles.ring()} cx={m.x} cy={m.y} r={m.r} />
          <circle class={styles.ring()} data-late="" cx={m.x} cy={m.y} r={m.r} />
        </g>
      {/if}
      <circle cx={m.x} cy={m.y} r={m.r} fill={markerColor} />
      {#if m.pill}
        <g pointer-events="none">
          <rect
            class={styles.pill()}
            x={m.pill.x}
            y={m.pill.y}
            width={m.pill.width}
            height={m.pill.height}
            rx={m.pill.height / 2}
            stroke-width="0.2"
          />
          <text
            class={styles.label()}
            x={m.pill.textX}
            y={m.y}
            font-size={m.pill.fontSize}
            dominant-baseline="central"
          >
            {m.label}
          </text>
        </g>
      {/if}
    </g>
  {/each}
</svg>
