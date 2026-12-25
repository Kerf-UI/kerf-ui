<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createPointer } from './pointer.core'
  import { pointerStyles } from './pointer.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    children?: Snippet
  }

  let { class: className, children, ...rest }: Props = $props()

  const { root: rootClass, arrow } = pointerStyles()
  let root = $state<HTMLDivElement>()

  onMount(() => {
    const instance = createPointer(root!)
    return () => instance.destroy()
  })
</script>

<div bind:this={root} aria-hidden="true" class={rootClass({ class: className })} {...rest}>
  {#if children}
    {@render children()}
  {:else}
    <svg viewBox="0 0 16 16" stroke-width="1" class="{arrow()} size-6">
      <path
        d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z"
      />
    </svg>
  {/if}
</div>
