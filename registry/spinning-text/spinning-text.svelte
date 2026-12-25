<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { spinningLetters, spinningTextStyles, stylesheet } from './spinning-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The text to set on the ring. End it with a separator such as • to make the loop read well. */
    text: string
    /** Seconds for one full turn. */
    duration?: number
    /** Turn counter-clockwise. */
    reverse?: boolean
    /** Radius of the ring, in `ch` (the width of a "0"). Grows with the text when left out. */
    radius?: number
    /** Content for the middle of the ring. */
    children?: Snippet
    class?: string
  }

  let {
    text,
    duration = 10,
    reverse = false,
    radius,
    children,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const letters = $derived(spinningLetters(text))
  const styles = spinningTextStyles()
  const vars = $derived(
    `--total:${letters.length};--kerf-spin-duration:${duration}s;--kerf-spin-direction:${reverse ? 'reverse' : 'normal'};${radius != null ? `--kerf-spin-r:${radius};` : ''}${style ?? ''}`,
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div class={styles.root({ class: className })} style={vars} {...rest}>
  <span class="sr-only">{text}</span>
  <div class={styles.ring()} aria-hidden="true">
    {#each letters as letter, i (i)}
      <span class={styles.letter()} style="--i:{i}">{letter}</span>
    {/each}
  </div>
  {#if children}
    <div class={styles.center()}>{@render children()}</div>
  {/if}
</div>
