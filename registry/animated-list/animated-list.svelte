<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createAnimatedList } from './animated-list.core'
  import { animatedListStyles } from './animated-list.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Milliseconds between one item appearing and the next. */
    delay?: number
    class?: string
    children?: Snippet
  }

  let { delay = 1000, class: className, children, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  let list: ReturnType<typeof createAnimatedList> | undefined

  onMount(() => {
    list = createAnimatedList(root!, { delay })
    return () => list?.destroy()
  })

  $effect(() => list?.update({ delay }))
</script>

<div bind:this={root} class={animatedListStyles({ class: className })} {...rest}>
  {@render children?.()}
</div>
