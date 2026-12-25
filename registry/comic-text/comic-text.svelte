<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { comicTextStyles, stylesheet } from './comic-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Font size, in rem. */
    fontSize?: number
    /** Colour of the letters, under the dots. Defaults to the theme's primary. */
    fill?: string
    /** Colour of the halftone dots and of the inner shadow. Defaults to the theme's highlight. */
    dots?: string
    /** Colour of the outline and of the hard shadow. Defaults to the theme's foreground. */
    outline?: string
    class?: string
  }

  let {
    fontSize = 5,
    fill = 'var(--primary)',
    dots = 'var(--highlight)',
    outline = 'var(--foreground)',
    class: className,
    children,
    ...rest
  }: Props = $props()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  class={comicTextStyles({ class: className })}
  style:font-size="{fontSize}rem"
  style:--kerf-fill={fill}
  style:--kerf-dots={dots}
  style:--kerf-outline={outline}
  {...rest}
>
  {@render children?.()}
</div>
