<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { animatedShinyTextStyles, stylesheet } from './animated-shiny-text.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & {
    /** Width of the band of light, in pixels. */
    shimmerWidth?: number
    /** Colour of the band of light, any CSS colour. */
    shineColor?: string
    class?: string
  }

  let {
    shimmerWidth = 120,
    shineColor = 'var(--foreground)',
    class: className,
    children,
    ...rest
  }: Props = $props()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span
  class={animatedShinyTextStyles({ class: className })}
  style:--kerf-shiny-width="{shimmerWidth}px"
  style:--kerf-shine={shineColor}
  {...rest}
>
  {@render children?.()}
</span>
