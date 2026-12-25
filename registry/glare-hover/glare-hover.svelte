<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    cssText,
    glareHoverStyles,
    glareVars,
    stylesheet,
    type GlareHoverOptions,
  } from './glare-hover.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<GlareHoverOptions> & { class?: string; children?: Snippet }

  let {
    color = 'var(--primary)',
    opacity = 0.14,
    angle = -45,
    size = 250,
    duration = 650,
    playOnce = false,
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  const inline = $derived(
    [cssText(glareVars({ color, opacity, angle, size, duration, playOnce })), style]
      .filter(Boolean)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  data-once={playOnce || undefined}
  class={glareHoverStyles({ class: className })}
  style={inline}
  {...rest}
>
  {@render children?.()}
</div>
