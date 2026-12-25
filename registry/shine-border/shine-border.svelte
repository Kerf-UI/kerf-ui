<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    DEFAULT_SHINE_COLORS,
    cssText,
    shineBorderStyles,
    shineVars,
    stylesheet,
  } from './shine-border.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Width of the border, in pixels. */
    borderWidth?: number
    /** Seconds for one full turn. */
    duration?: number
    /** One CSS colour or several, any syntax: `var(--primary)`, `oklch(…)`. */
    shineColor?: string | string[]
    class?: string
  }

  let {
    borderWidth = 1,
    duration = 8,
    shineColor = DEFAULT_SHINE_COLORS,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const inline = $derived(
    [cssText(shineVars(borderWidth, duration, shineColor)), style].filter(Boolean).join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  aria-hidden="true"
  class={shineBorderStyles({ class: className })}
  style={inline}
  {...rest}
></div>
