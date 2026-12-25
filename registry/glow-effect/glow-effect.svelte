<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    defaultColors,
    glowFillClass,
    glowEffectStyles,
    glowStyle,
    stylesheet,
    type GlowBlur,
    type GlowMode,
  } from './glow-effect.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'style'> & {
    /** Colours of the glow, any CSS colour. Defaults to the theme's accents. */
    colors?: string[]
    /** How the glow moves. */
    mode?: GlowMode
    /** Softness, in pixels, or one of the presets. */
    blur?: GlowBlur
    /** Size of the glow relative to its box. Above 1 it spills past the edges. */
    scale?: number
    /** Seconds for one cycle. */
    duration?: number
    class?: string
    style?: string
  }

  let {
    colors = defaultColors,
    mode = 'rotate',
    blur = 'medium',
    scale = 1,
    duration = 6,
    class: className,
    style = '',
    ...rest
  }: Props = $props()

  const vars = $derived(
    Object.entries(glowStyle(mode, colors, blur, scale, duration))
      .map(([key, value]) => `${key}:${value}`)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  aria-hidden="true"
  class={glowEffectStyles({ mode, class: className })}
  style="{vars};{style}"
  {...rest}
>
  <span class={glowFillClass}></span>
</div>
