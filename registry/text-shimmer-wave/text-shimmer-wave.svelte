<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    shimmerWave,
    stylesheet,
    textShimmerWaveStyles,
    type TextShimmerWaveTiming,
  } from './text-shimmer-wave.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> &
    TextShimmerWaveTiming & {
      /** The text the wave runs through. Svelte can't take a plain string as children. */
      text: string
      /** The element to render. */
      as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
      class?: string
    }

  let {
    text,
    as = 'p',
    duration,
    spread,
    pause,
    lift,
    grow,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const styles = textShimmerWaveStyles()
  const wave = $derived(shimmerWave(text, { duration, spread, pause, lift, grow }))
  const vars = $derived(
    Object.entries(wave.vars)
      .map(([name, value]) => `${name}:${value}`)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={as}
  class={styles.root({ class: className })}
  style="{vars};{style ?? ''}"
  {...rest}
>
  <span class={styles.sr()}>{text}</span>
  <span aria-hidden="true">
    {#each wave.words as word (word.start)}
      {#if word.space}{word.chars.join('')}{:else}<span class={styles.word()}>
          {#each word.chars as char, j (j)}<span class={styles.char()} style="--i:{word.start + j}">
              {char}
            </span>{/each}
        </span>{/if}
    {/each}
  </span>
</svelte:element>
