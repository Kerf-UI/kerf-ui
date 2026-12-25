<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { bentoStyles } from './bento-grid.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The card's title. */
    name: string
    /** One line under the title. */
    description: string
    /** Where the call to action leads. */
    href: string
    /** Text of the call to action. */
    cta: string
    /** An icon, usually an inline `<svg>`. It fills a 3rem square. */
    icon?: Snippet
    /** Fills the card behind the text: a pattern, a marquee, anything. Position it yourself. */
    background?: Snippet
    class?: string
  }

  let {
    name,
    description,
    href,
    cta,
    icon,
    background,
    class: className,
    ...rest
  }: Props = $props()

  const s = bentoStyles()
</script>

<!-- A card with a title, a description and a background. The call to action slides in on hover and focus. -->
<div class={s.card({ class: className })} {...rest}>
  <div>{@render background?.()}</div>
  <div class={s.body()}>
    <div class={s.text()}>
      {#if icon}
        <div aria-hidden="true" class={s.icon()}>{@render icon()}</div>
      {/if}
      <h3 class={s.title()}>{name}</h3>
      <p class={s.description()}>{description}</p>
    </div>
    <div class={s.action()}>
      <a {href} class={s.link()}>
        {cta}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class={s.arrow()}
        >
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </a>
    </div>
  </div>
  <div class={s.veil()}></div>
</div>
