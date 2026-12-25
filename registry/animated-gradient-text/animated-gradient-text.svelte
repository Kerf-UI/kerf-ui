<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { animatedGradientTextStyles, stylesheet } from './animated-gradient-text.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & {
    /** How fast the gradient moves. 1 is a slow drift, 2 is twice as fast. */
    speed?: number
    /** Start and end colour of the gradient, any CSS colour. Defaults to the theme's primary. */
    colorFrom?: string
    /** The colour in the middle of the gradient, any CSS colour. Defaults to the theme's highlight. */
    colorTo?: string
    class?: string
  }

  let {
    speed = 1,
    colorFrom = 'var(--primary)',
    colorTo = 'var(--highlight)',
    class: className,
    children,
    ...rest
  }: Props = $props()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span
  class={animatedGradientTextStyles({ class: className })}
  style:--kerf-bg-size="{speed * 300}%"
  style:--kerf-from={colorFrom}
  style:--kerf-to={colorTo}
  {...rest}
>
  {@render children?.()}
</span>
