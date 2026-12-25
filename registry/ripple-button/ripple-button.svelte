<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { ripple } from './ripple-button.core'
  import { rippleButtonStyles, stylesheet } from './ripple-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & {
    /** Colour of the ripple, any CSS colour. */
    rippleColor?: string
    /** Time the ripple takes to grow and fade, as a CSS time. */
    duration?: string
    class?: string
  }

  let {
    rippleColor = 'color-mix(in srgb, var(--primary-foreground) 32%, transparent)',
    duration = '600ms',
    class: className,
    children,
    onclick,
    ...rest
  }: Props = $props()

  let layer = $state<HTMLSpanElement>()
  const styles = rippleButtonStyles()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button
  type="button"
  class={styles.root({ class: className })}
  onclick={(event) => {
    ripple(layer!, event, { color: rippleColor, duration })
    onclick?.(event)
  }}
  {...rest}
>
  <span class={styles.label()}>{@render children?.()}</span>
  <span bind:this={layer} class={styles.layer()} aria-hidden="true"></span>
</button>
