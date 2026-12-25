<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTextMorph, type TextMorphOptions } from './text-morph.core'
  import { stylesheet, textMorphStyles } from './text-morph.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> &
    Partial<TextMorphOptions> & {
      /** The element to render. */
      as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
      class?: string
    }

  let { text = '', as = 'p', duration = 550, class: className, ...rest }: Props = $props()

  let root = $state<HTMLElement>()
  let display = $state<HTMLSpanElement>()
  let morph: ReturnType<typeof createTextMorph> | undefined
  const styles = textMorphStyles()
  const options = $derived({ text, duration })

  onMount(() => {
    morph = createTextMorph(root!, display!, options)
    return () => morph?.destroy()
  })

  $effect(() => morph?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element this={as} bind:this={root} class={styles.root({ class: className })} {...rest}>
  <span class={styles.sr()}>{text}</span>
  <span bind:this={display} class={styles.display()} aria-hidden="true"></span>
</svelte:element>
