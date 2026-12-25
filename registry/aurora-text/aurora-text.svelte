<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { auroraVars, auroraTextStyles, defaultColors, stylesheet } from './aurora-text.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'color'> & {
    /** Colours of the gradient, any CSS colour. Defaults to the theme's two accents. */
    colors?: string[]
    /** Animation speed. 1 is one loop in 8 seconds. */
    speed?: number
    class?: string
  }

  let { colors = defaultColors, speed = 1, class: className, children, ...rest }: Props = $props()

  const vars = $derived(auroraVars(colors, speed))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span
  class={auroraTextStyles({ class: className })}
  style:--kerf-aurora={vars.gradient}
  style:--kerf-aurora-time={vars.time}
  {...rest}
>
  {@render children?.()}
</span>
