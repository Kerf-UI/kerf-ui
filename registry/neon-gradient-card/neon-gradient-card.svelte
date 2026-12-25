<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    DEFAULT_NEON_COLORS,
    cssText,
    neonGradientCardStyles,
    neonVars,
    stylesheet,
    type NeonGradientCardOptions,
  } from './neon-gradient-card.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<NeonGradientCardOptions> & {
      /** Classes for the inner surface, where the padding lives. */
      contentClass?: string
      class?: string
      children?: Snippet
    }

  let {
    borderSize = 2,
    borderRadius = 'calc(var(--radius) + 4px)',
    neonColors = DEFAULT_NEON_COLORS,
    glow = 28,
    glowOpacity = 0.55,
    duration = 3,
    class: className,
    contentClass,
    style,
    children,
    ...rest
  }: Props = $props()

  const slots = neonGradientCardStyles()
  const inline = $derived(
    [
      cssText(neonVars({ borderSize, borderRadius, neonColors, glow, glowOpacity, duration })),
      style,
    ]
      .filter(Boolean)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div class={slots.root({ class: className })} style={inline} {...rest}>
  <span aria-hidden="true" class={slots.ring()}></span>
  <span aria-hidden="true" class={slots.glow()}></span>
  <div class={slots.content({ class: contentClass })}>
    {@render children?.()}
  </div>
</div>
