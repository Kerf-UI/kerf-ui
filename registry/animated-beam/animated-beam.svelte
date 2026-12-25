<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { SVGAttributes } from 'svelte/elements'
  import { createAnimatedBeam } from './animated-beam.core'
  import { animatedBeamStyles, beamStops } from './animated-beam.styles'

  type Props = Omit<SVGAttributes<SVGSVGElement>, 'class' | 'children' | 'fill'> & {
    /** The positioned element the beam is drawn in. Put the nodes and the beam inside it. */
    containerRef?: HTMLElement | null
    /** Where the beam starts. */
    fromRef?: HTMLElement | null
    /** Where the beam ends. */
    toRef?: HTMLElement | null
    /** How far the path bows, in pixels. Positive bows downward, negative upward. */
    curvature?: number
    /** Travel from `toRef` to `fromRef` instead. */
    reverse?: boolean
    /** Colour of the resting line. */
    pathColor?: string
    /** Width of the line and the beam, in pixels. */
    pathWidth?: number
    /** Opacity of the resting line. */
    pathOpacity?: number
    /** Colour of the bright head of the beam. */
    gradientStartColor?: string
    /** Colour of the beam's tail. */
    gradientStopColor?: string
    /** Seconds before the first sweep. */
    delay?: number
    /** Seconds for one sweep. */
    duration?: number
    /** Seconds of rest between two sweeps. */
    repeatDelay?: number
    startXOffset?: number
    startYOffset?: number
    endXOffset?: number
    endYOffset?: number
    class?: string
  }

  let {
    containerRef,
    fromRef,
    toRef,
    curvature = 0,
    reverse = false,
    pathColor = 'var(--muted-foreground)',
    pathWidth = 2,
    pathOpacity = 0.25,
    gradientStartColor = 'var(--primary)',
    gradientStopColor = 'var(--highlight)',
    delay = 0,
    duration = 5,
    repeatDelay = 0,
    startXOffset = 0,
    startYOffset = 0,
    endXOffset = 0,
    endYOffset = 0,
    class: className,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = `beam${uid.replace(/\W/g, '')}`
  const styles = animatedBeamStyles()
  const colors = $derived({ start: gradientStartColor, stop: gradientStopColor })

  let svg = $state<SVGSVGElement>()
  let beam: ReturnType<typeof createAnimatedBeam> | undefined
  const options = $derived({
    container: containerRef,
    from: fromRef,
    to: toRef,
    curvature,
    reverse,
    duration,
    delay,
    repeatDelay,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset,
  })

  onMount(() => {
    beam = createAnimatedBeam(svg!, options)
    return () => beam?.destroy()
  })

  $effect(() => beam?.update(options))
</script>

<svg bind:this={svg} aria-hidden="true" class={styles.root({ class: className })} {...rest}>
  <path
    class={styles.track()}
    style:stroke={pathColor}
    style:stroke-opacity={pathOpacity}
    style:stroke-width={pathWidth}
    stroke-linecap="round"
  />
  <path class={styles.beam()} stroke="url(#{id})" stroke-width={pathWidth} stroke-linecap="round" />
  <defs>
    <linearGradient {id} gradientUnits="userSpaceOnUse">
      {#each beamStops as stop, i (i)}
        <stop
          offset={stop.offset}
          style:stop-color={colors[stop.color]}
          style:stop-opacity={stop.opacity}
        />
      {/each}
    </linearGradient>
  </defs>
</svg>
