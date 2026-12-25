<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createText3DFlip, type Text3DFlipOptions } from './text-3d-flip.core'
  import { flipWords, stylesheet, text3dFlipStyles } from './text-3d-flip.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> &
    Partial<Text3DFlipOptions> & {
      /** The text to flip. */
      text: string
      /** The element to render. */
      as?: string
      /** The side the front of each letter rolls towards. */
      rotateDirection?: 'top' | 'right' | 'bottom' | 'left'
      class?: string
    }

  let {
    text,
    as = 'p',
    rotateDirection = 'top',
    duration = 0.6,
    staggerDuration = 0.04,
    staggerFrom = 'first',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLElement>()
  let flip: ReturnType<typeof createText3DFlip> | undefined
  const words = $derived(flipWords(text))
  const options = $derived({ duration, staggerDuration, staggerFrom })
  const styles = text3dFlipStyles()
  // why: Svelte trims a bare space between inline elements; an expression keeps it.
  const space = ' '

  onMount(() => {
    flip = createText3DFlip(root!, options)
    return () => flip?.destroy()
  })

  $effect(() => flip?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={as}
  bind:this={root}
  class={styles.root({ class: className })}
  data-dir={rotateDirection}
  {...rest}
>
  <span class="sr-only">{text}</span>
  <span aria-hidden="true">
    {#each words as letters, w (w)}
      <span>
        {#if w > 0}{space}{/if}
        <span class={styles.word()}>
          {#each letters as letter, i (i)}
            <span class={styles.char()}>
              <span class={styles.front()}>{letter}</span>
              <span class={styles.back()}>{letter}</span>
            </span>
          {/each}
        </span>
      </span>
    {/each}
  </span>
</svelte:element>
