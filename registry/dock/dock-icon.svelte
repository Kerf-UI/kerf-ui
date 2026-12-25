<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements'
  import { dockStyles } from './dock.styles'

  type Props = Omit<HTMLAnchorAttributes & HTMLButtonAttributes, 'class'> & {
    /** The name of the icon: read by screen readers and shown above the icon on hover or focus. */
    label: string
    /** Use the flat look of a dock with `disableMagnification`: a background on hover. */
    flat?: boolean
    class?: string
    children?: Snippet
  }

  let { label, flat = false, class: className, children, href, ...rest }: Props = $props()

  const styles = $derived(dockStyles({ flat }))
</script>

<svelte:element
  this={href === undefined ? 'button' : 'a'}
  type={href === undefined ? 'button' : undefined}
  {href}
  aria-label={label}
  data-dock-item=""
  class={styles.icon({ class: className })}
  {...rest}
>
  <span class={styles.glyph()}>{@render children?.()}</span>
  <span aria-hidden="true" class={styles.label()}>{label}</span>
</svelte:element>
