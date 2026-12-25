<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    DIGITS,
    slidingNumberParts,
    slidingNumberStyles,
    stylesheet,
    type SlidingNumberFormat,
  } from './sliding-number.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children'> &
    SlidingNumberFormat & {
      /** The number to show. Change it and the digits that differ slide to their new value. */
      value: number
      /** Time a slide takes, in milliseconds. */
      duration?: number
      class?: string
    }

  let {
    value,
    decimals,
    minDigits,
    decimalSeparator,
    groupSeparator,
    duration = 600,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const styles = slidingNumberStyles()
  const format = $derived(
    slidingNumberParts(value, { decimals, minDigits, decimalSeparator, groupSeparator }),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span
  class={styles.root({ class: className })}
  style="--kerf-sn-duration:{duration}ms;{style ?? ''}"
  {...rest}
>
  <span class={styles.sr()}>{format.text}</span>
  <span class="contents" aria-hidden="true">
    {#each format.parts as part (part.key)}
      {#if part.kind === 'text'}
        <span class={styles.gap()}>{part.text}</span>
      {:else}
        <span class={styles.col()} style="--kerf-sn-p:{part.place}">
          <span class="invisible">0</span>
          {#each DIGITS as n (n)}
            <span class={styles.cell()} style="--kerf-sn-n:{n}">{n}</span>
          {/each}
        </span>
      {/if}
    {/each}
  </span>
</span>
