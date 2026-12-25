<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createAddToCartButton, type AddToCartOptions } from './add-to-cart-button.core'
  import { addToCartButtonStyles, stylesheet } from './add-to-cart-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'onchange'> &
    Partial<AddToCartOptions> & { size?: 'md' | 'sm'; hint?: boolean; class?: string }

  let {
    quantity,
    defaultQuantity = 0,
    max = 99,
    label = 'Add to cart',
    price,
    currency = '€',
    itemName = 'item',
    image,
    target,
    note = '',
    onQuantityChange,
    onLand,
    size = 'md',
    hint = true,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let engine: ReturnType<typeof createAddToCartButton> | undefined
  const options = $derived({
    quantity,
    defaultQuantity,
    max,
    label,
    price,
    currency,
    itemName,
    image,
    target,
    note,
    onQuantityChange,
    onLand,
  })
  // why: only the first paint is rendered here; the engine owns data-state and inert afterwards.
  const start = untrack(() =>
    Math.min(Math.max(0, Math.floor(quantity ?? defaultQuantity) || 0), max),
  )
  const money = $derived(
    price != null
      ? ` · ${currency}${price.toLocaleString('en', { maximumFractionDigits: 2 })}`
      : '',
  )

  onMount(() => {
    engine = createAddToCartButton(root!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={addToCartButtonStyles({ class: className })}
  data-state={start > 0 ? 'stepper' : 'idle'}
  data-size={size}
  {...rest}
>
  <div class="kerf-atc-pill">
    <button type="button" class="kerf-atc-add" inert={start > 0}>
      <svg class="kerf-atc-cart" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 4h2.2l2 11h10.4l1.9-8H6.1" />
        <circle cx="9" cy="19.5" r="1.1" />
        <circle cx="16.5" cy="19.5" r="1.1" />
      </svg>
      <span class="kerf-atc-add-text">{label}{money}</span>
    </button>
    <div class="kerf-atc-step" role="group" aria-label={`${itemName} quantity`} inert={start === 0}>
      <button
        type="button"
        class="kerf-atc-btn kerf-atc-minus"
        aria-label={`Remove one ${itemName}`}
      >
        <svg class="kerf-atc-dash" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4.5 10h11" />
        </svg>
        <svg class="kerf-atc-trash" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M5.4 6l.7 9.6c0 .5.4.9.9.9h6c.5 0 .9-.4.9-.9l.7-9.6M8.4 9v4.4M11.6 9v4.4" />
          <path class="kerf-atc-lid" d="M4 6h12M8 6V4.2h4V6" />
        </svg>
      </button>
      <span class="kerf-atc-count" aria-hidden="true">
        <span class="kerf-atc-num">{start || ''}</span>
      </span>
      <span class="kerf-atc-sr-count"></span>
      <button
        type="button"
        class="kerf-atc-btn kerf-atc-plus"
        aria-label={`Add one more ${itemName}`}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4.5 10h11M10 4.5v11" />
        </svg>
      </button>
    </div>
  </div>
  {#if hint}
    <p class="kerf-atc-hint" aria-hidden="true"></p>
  {/if}
  <span class="kerf-atc-sr" aria-live="polite"></span>
</div>
