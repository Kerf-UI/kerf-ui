<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createWordRotate } from './word-rotate.core'
  import { stylesheet, wordRotateStyles } from './word-rotate.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & {
    /** The words to rotate through. */
    words: string[]
    /** Time each word stays, in milliseconds. */
    duration?: number
    class?: string
  }

  let { words, duration = 2500, class: className, ...rest }: Props = $props()

  let root = $state<HTMLSpanElement>()
  let rotate: ReturnType<typeof createWordRotate> | undefined
  const styles = wordRotateStyles()
  const key = $derived(words.join('\u0000'))

  onMount(() => {
    rotate = createWordRotate(root!, { duration })
    return () => rotate?.destroy()
  })

  $effect(() => rotate?.update({ duration }))
  $effect(() => {
    void key
    rotate?.reset()
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span bind:this={root} class={styles.root({ class: className })} {...rest}>
  <span class={styles.sr()}>{words.join(', ')}</span>
  {#each words as word, i (`${i}-${word}`)}
    <span data-word="" data-state={i === 0 ? 'active' : 'idle'} aria-hidden="true">{word}</span>
  {/each}
</span>
