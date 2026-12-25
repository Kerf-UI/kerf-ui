<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createSparklesText, type SparklesTextOptions } from './sparkles-text.core'
  import { defaultColors, sparklesTextStyles, stylesheet } from './sparkles-text.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> &
    Partial<SparklesTextOptions> & { class?: string }

  let { count = 10, colors = defaultColors, class: className, children, ...rest }: Props = $props()

  const { root, layer } = sparklesTextStyles()
  let layerEl = $state<HTMLSpanElement>()
  let sparkles: ReturnType<typeof createSparklesText> | undefined
  const options = $derived({ count, colors })

  onMount(() => {
    sparkles = createSparklesText(layerEl!, options)
    return () => sparkles?.destroy()
  })

  $effect(() => sparkles?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span class={root({ class: className })} {...rest}>
  <span bind:this={layerEl} class={layer()} aria-hidden="true"></span>
  {@render children?.()}
</span>
