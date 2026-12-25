<script lang="ts">
  import AddToCartButton from '../add-to-cart-button.svelte'

  let cart = $state<HTMLSpanElement>()
  let count = $state(0)
</script>

<div class="flex items-center gap-4">
  <AddToCartButton
    price={49}
    itemName="Kerf tee"
    note="Free delivery over €50"
    target={() => cart}
    onLand={(q) => (count = q)}
    onQuantityChange={(q) => q < count && (count = q)}
  />
  <span
    bind:this={cart}
    class="border-border bg-background text-foreground relative mb-8 grid size-12 place-items-center rounded-full border"
  >
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4h2.2l2 11h10.4l1.9-8H6.1" />
      <circle cx="9" cy="19.5" r="1.1" />
      <circle cx="16.5" cy="19.5" r="1.1" />
    </svg>
    <span
      class={[
        'bg-primary text-primary-foreground absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-[5px] text-[11px] font-semibold tabular-nums transition-transform duration-300 ease-[cubic-bezier(.3,1.7,.5,1)]',
        count > 0 ? 'scale-100' : 'scale-0',
      ]}
      role="status"
      aria-label={`${count} items in cart`}
    >
      {count}
    </span>
  </span>
</div>
