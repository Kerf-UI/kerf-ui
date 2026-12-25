<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTilt } from './tilt.core'
  import { tiltStyles } from './tilt.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    class?: string
    children: Snippet
    /** Largest angle, in degrees, reached at the edge of the card. */
    rotation?: number
    /** Lifts the edge away from the pointer instead of toward it. */
    reverse?: boolean
    /** Distance of the viewer, in pixels. Smaller is more dramatic. */
    perspective?: number
    /** A soft white highlight that follows the pointer across the card. */
    glare?: boolean
    /** Stiffness of the spring. */
    stiffness?: number
    /** Damping of the spring. Lower bounces more. */
    damping?: number
  }

  let {
    rotation = 10,
    reverse = false,
    perspective = 900,
    glare = false,
    stiffness = 170,
    damping = 16,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let tilt: ReturnType<typeof createTilt> | undefined
  const options = $derived({ rotation, reverse, perspective, stiffness, damping })
  const styles = tiltStyles()

  onMount(() => {
    tilt = createTilt(root!, options)
    return () => tilt?.destroy()
  })

  $effect(() => tilt?.update(options))
</script>

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  <div class={styles.inner()}>
    {@render children()}
    {#if glare}
      <div class={styles.glare()} aria-hidden="true" data-kerf-tilt-glare=""></div>
    {/if}
  </div>
</div>
