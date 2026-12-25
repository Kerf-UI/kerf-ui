<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createSmoothCursor,
    type SmoothCursorOptions,
    type SpringConfig,
  } from './smooth-cursor.core'
  import { smoothCursorStyles } from './smooth-cursor.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Spring of the position. Rotation and scale use their own, stiffer springs. */
    springConfig?: Partial<SpringConfig>
    /** Take over the whole page instead of the parent element. */
    global?: boolean
    class?: string
    children?: Snippet
  }

  let { springConfig, global, class: className, children, ...rest }: Props = $props()

  const { root: rootClass, arrow } = smoothCursorStyles()
  let root = $state<HTMLDivElement>()
  let cursor: ReturnType<typeof createSmoothCursor> | undefined
  const options = $derived<SmoothCursorOptions>({ springConfig, global })

  onMount(() => {
    cursor = createSmoothCursor(root!, options)
    return () => cursor?.destroy()
  })

  $effect(() => cursor?.update(options))
</script>

<div bind:this={root} aria-hidden="true" class={rootClass({ class: className })} {...rest}>
  {#if children}
    {@render children()}
  {:else}
    <svg width="25" height="27" viewBox="0 0 50 54" fill="none" class={arrow()}>
      <path
        d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
        stroke-width="2.25825"
      />
    </svg>
  {/if}
</div>
