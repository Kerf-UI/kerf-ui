<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createOrbit } from './orbiting-circles.core'
  import { orbitingCirclesStyles, stylesheet } from './orbiting-circles.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Orbit the other way. */
    reverse?: boolean
    /** Seconds for one full turn. */
    duration?: number
    /** Radius of the orbit, in pixels. */
    radius?: number
    /** Draw the orbit as a thin circle. */
    path?: boolean
    /** Width and height given to every item, in pixels. */
    iconSize?: number
    class?: string
    children?: Snippet
  }

  let {
    reverse = false,
    duration = 20,
    radius = 160,
    path = true,
    iconSize = 30,
    class: className,
    children,
    ...rest
  }: Props = $props()

  const styles = orbitingCirclesStyles()
  let root = $state<HTMLDivElement>()

  // The core watches the children itself, so it is created once.
  onMount(() => {
    const orbit = createOrbit(root!)
    return () => orbit.destroy()
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={styles.root({ class: className })}
  data-reverse={reverse ? '' : undefined}
  style:--orbit-radius="{radius}px"
  style:--orbit-duration="{duration}s"
  style:--orbit-size="{iconSize}px"
  {...rest}
>
  {#if path}
    <svg data-orbit-ring aria-hidden="true" class="pointer-events-none absolute inset-0 size-full">
      <circle class={styles.ring()} cx="50%" cy="50%" r={radius} />
    </svg>
  {/if}
  {@render children?.()}
</div>
