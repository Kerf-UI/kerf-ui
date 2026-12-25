<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { interactiveHoverButtonStyles, stylesheet } from './interactive-hover-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & { class?: string }

  let { class: className, children, ...rest }: Props = $props()

  const styles = interactiveHoverButtonStyles()
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button type="button" class={styles.root({ class: className })} {...rest}>
  <span class={styles.fill()} aria-hidden="true"></span>
  <span class={styles.row()}>
    <span class={styles.dot()}></span>
    <span class={styles.label()}>{@render children?.()}</span>
  </span>
  <span class={styles.reveal()} aria-hidden="true">
    <span>{@render children?.()}</span>
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  </span>
</button>
