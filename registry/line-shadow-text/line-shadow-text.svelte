<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { lineShadowTextStyles, stylesheet, type LineShadowTag } from './line-shadow-text.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
    /** Colour of the shadow lines, any CSS colour. */
    shadowColor?: string
    /** The tag to render. */
    as?: LineShadowTag
    class?: string
  }

  let {
    shadowColor = 'var(--muted-foreground)',
    as: tag = 'span',
    class: className,
    children,
    ...rest
  }: Props = $props()

  const { root, shadow } = lineShadowTextStyles()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={tag}
  class={root({ class: className })}
  style:--kerf-shadow={shadowColor}
  {...rest}
>
  <span class={shadow()} aria-hidden="true">{@render children?.()}</span>
  {@render children?.()}
</svelte:element>
