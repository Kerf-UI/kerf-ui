<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { meteorItems, meteorsStyles, meteorsVars, stylesheet } from './meteors.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** How many meteors. */
    number?: number
    /** Shortest wait before a meteor first appears, in seconds. */
    minDelay?: number
    /** Longest wait before a meteor first appears, in seconds. */
    maxDelay?: number
    /** Fastest crossing, in seconds. */
    minDuration?: number
    /** Slowest crossing, in seconds. */
    maxDuration?: number
    /** Direction of travel in degrees, as in CSS: 0 is right, 90 is down. */
    angle?: number
    class?: string
  }

  let {
    number = 20,
    minDelay = 0.2,
    maxDelay = 1.2,
    minDuration = 2,
    maxDuration = 10,
    angle = 110,
    class: className,
    ...rest
  }: Props = $props()

  const meteors = $derived(
    meteorItems({ number, minDelay, maxDelay, minDuration, maxDuration, angle }),
  )
  const vars = $derived(meteorsVars(angle))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  aria-hidden="true"
  class={meteorsStyles({ class: className })}
  style:--angle={vars['--angle']}
  style:--travel={vars['--travel']}
  {...rest}
>
  {#each meteors as m, i (i)}
    <span
      class="kerf-meteor"
      style:left="{m.left}%"
      style:--delay="{m.delay}s"
      style:--duration="{m.duration}s"
      style:--rest={m.rest}
      style:--tail="{m.tail}px"
    ></span>
  {/each}
</div>
