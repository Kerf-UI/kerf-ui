<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    circularProgressPercent,
    circularProgressStyles,
    circularProgressVars,
    stylesheet,
  } from './animated-circular-progress-bar.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The current value, between `min` and `max`. */
    value?: number
    min?: number
    max?: number
    /** The gauge's colour. Any CSS colour; defaults to the primary token. */
    color?: string
    /** The colour of the remaining track. */
    trackColor?: string
    /** Show the percentage in the middle. */
    showValue?: boolean
    class?: string
  }

  let {
    value = 0,
    min = 0,
    max = 100,
    color = 'var(--primary)',
    trackColor = 'color-mix(in srgb, var(--foreground) 14%, transparent)',
    showValue = true,
    class: className,
    style,
    'aria-label': label = 'Progress',
    ...rest
  }: Props = $props()

  const styles = circularProgressStyles()
  const vars = $derived(
    Object.entries(
      circularProgressVars(circularProgressPercent(value, min, max), color, trackColor),
    )
      .map(([key, val]) => `${key}:${val}`)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  role="progressbar"
  aria-label={label}
  aria-valuemin={min}
  aria-valuemax={max}
  aria-valuenow={value}
  class={styles.root({ class: className })}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" class={styles.svg()}>
    <circle
      class="kerf-cpb-track"
      cx="50"
      cy="50"
      r="45"
      pathLength="100"
      stroke-width="10"
      stroke-linecap="round"
    />
    <circle
      class="kerf-cpb-arc"
      cx="50"
      cy="50"
      r="45"
      pathLength="100"
      stroke-width="10"
      stroke-linecap="round"
    />
  </svg>
  {#if showValue}
    <span aria-hidden="true" class={styles.value()}></span>
  {/if}
</div>
