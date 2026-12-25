<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createMagicCard } from './magic-card.core'
  import {
    MAGIC_CARD_DEFAULTS,
    cssText,
    magicCardStyles,
    magicCardVars,
    stylesheet,
    type MagicCardOptions,
  } from './magic-card.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<MagicCardOptions> & { class?: string; children?: Snippet }

  let {
    mode = MAGIC_CARD_DEFAULTS.mode,
    gradientSize = MAGIC_CARD_DEFAULTS.gradientSize,
    gradientFrom = MAGIC_CARD_DEFAULTS.gradientFrom,
    gradientTo = MAGIC_CARD_DEFAULTS.gradientTo,
    gradientColor = MAGIC_CARD_DEFAULTS.gradientColor,
    glowFrom = MAGIC_CARD_DEFAULTS.glowFrom,
    glowTo = MAGIC_CARD_DEFAULTS.glowTo,
    glowAngle = MAGIC_CARD_DEFAULTS.glowAngle,
    glowSize = MAGIC_CARD_DEFAULTS.glowSize,
    glowBlur = MAGIC_CARD_DEFAULTS.glowBlur,
    glowOpacity = MAGIC_CARD_DEFAULTS.glowOpacity,
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  const slots = magicCardStyles()
  const inline = $derived(
    [
      cssText(
        magicCardVars({
          mode,
          gradientSize,
          gradientFrom,
          gradientTo,
          gradientColor,
          glowFrom,
          glowTo,
          glowAngle,
          glowSize,
          glowBlur,
          glowOpacity,
        }),
      ),
      style,
    ]
      .filter(Boolean)
      .join(';'),
  )

  onMount(() => {
    const card = createMagicCard(root!)
    return () => card.destroy()
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={slots.root({ class: className })} style={inline} {...rest}>
  {#if mode === 'orb'}
    <span aria-hidden="true" class={slots.orb()}></span>
  {:else}
    <span aria-hidden="true" class={slots.spot()}></span>
  {/if}
  <div class={slots.content()}>
    {@render children?.()}
  </div>
</div>
