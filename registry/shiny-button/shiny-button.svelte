<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { shinyButtonStyles, stylesheet } from './shiny-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & { class?: string }

  let { class: className, children, ...rest }: Props = $props()

  const styles = shinyButtonStyles()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button type="button" class={styles.root({ class: className })} {...rest}>
  <span class={styles.label()}>{@render children?.()}</span>
  <span class={styles.sheen()} aria-hidden="true"></span>
</button>
