<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTextReveal } from './text-reveal.core'
  import { splitWords, stylesheet, textRevealStyles } from './text-reveal.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The sentence to reveal, word by word. */
    text: string
    /** Height of the scroll track, as a multiple of the visible height. */
    length?: number
    class?: string
  }

  let { text, length = 2, class: className, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  let reveal: ReturnType<typeof createTextReveal> | undefined
  const words = $derived(splitWords(text))
  const styles = textRevealStyles()
  // why: Svelte trims a bare space between inline elements; an expression keeps it.
  const space = ' '

  onMount(() => {
    reveal = createTextReveal(root!, { length })
    return () => reveal?.destroy()
  })

  $effect(() => reveal?.update({ length }))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  <div class={styles.stage()}>
    <p class={styles.text()}>
      <span class="sr-only">{text}</span>
      <span aria-hidden="true">
        {#each words as word, i (i)}
          <span class="kerf-reveal-word" style="--i:{i};--n:{words.length}">{word}</span>{space}
        {/each}
      </span>
    </p>
  </div>
</div>
