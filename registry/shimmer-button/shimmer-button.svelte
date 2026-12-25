<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { shimmerButtonStyles, shimmerVars, stylesheet } from './shimmer-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & {
    /** Colour of the light that travels round the edge. */
    shimmerColor?: string
    /** Width of the lit edge, as a CSS length. */
    shimmerSize?: string
    /** Time for the light to cross the button. */
    shimmerDuration?: string
    /** Corner radius, as a CSS length. */
    borderRadius?: string
    /** The button's fill, any CSS background. */
    background?: string
    class?: string
    children?: Snippet
  }

  let {
    shimmerColor = 'var(--primary-foreground)',
    shimmerSize = '1.5px',
    shimmerDuration = '3s',
    borderRadius = '99px',
    background = 'var(--primary)',
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  const styles = shimmerButtonStyles()
  const vars = $derived(
    Object.entries(
      shimmerVars({ shimmerColor, shimmerSize, shimmerDuration, borderRadius, background }),
    )
      .map(([name, value]) => `${name}:${value}`)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button
  type="button"
  class={styles.root({ class: className })}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <span class={styles.sweep()} aria-hidden="true"></span>
  <span class={styles.edge()} aria-hidden="true"></span>
  <span class={styles.label()}>{@render children?.()}</span>
</button>
