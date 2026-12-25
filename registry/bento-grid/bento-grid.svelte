<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { bentoStyles } from './bento-grid.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    children?: Snippet
  }

  let { class: className, children, ...rest }: Props = $props()
</script>

<!-- A three-column grid of BentoCards. Give each card its span with a `col-span-*` class. -->
<div class={bentoStyles().grid({ class: className })} {...rest}>
  {@render children?.()}
</div>
