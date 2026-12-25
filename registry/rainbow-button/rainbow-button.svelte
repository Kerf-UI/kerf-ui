<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { rainbowButtonStyles, stylesheet } from './rainbow-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & {
    /** "default" is a primary pill, "outline" a neutral one. */
    variant?: 'default' | 'outline'
    /** Height and padding. "icon" is a square. */
    size?: 'default' | 'sm' | 'lg' | 'icon'
    class?: string
  }

  let { variant, size, class: className, children, ...rest }: Props = $props()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button type="button" class={rainbowButtonStyles({ variant, size, class: className })} {...rest}>
  {@render children?.()}
</button>
