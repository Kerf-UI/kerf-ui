<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { kineticTextStyles, splitWords, stylesheet } from './kinetic-text.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
    /** The text. Each letter reacts to the pointer. */
    text: string
    /** The element to render. */
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'
    class?: string
  }

  let { text, as: tag = 'h1', class: className, ...rest }: Props = $props()

  const words = $derived(splitWords(text))
  // A real space between words, so the heading wraps there.
  const space = ' '
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element this={tag} class={kineticTextStyles({ class: className })} {...rest}>
  <span class="sr-only">{text}</span>
  <span aria-hidden="true">
    {#each words as letters, w (w)}
      <span>
        {#if w > 0}{space}{/if}
        <span class="kerf-kinetic-word">
          {#each letters as letter, i (i)}
            <span class="kerf-kinetic-letter">{letter}</span>
          {/each}
        </span>
      </span>
    {/each}
  </span>
</svelte:element>
