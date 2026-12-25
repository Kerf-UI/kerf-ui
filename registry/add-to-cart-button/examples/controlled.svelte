<script lang="ts">
  import AddToCartButton from '../add-to-cart-button.svelte'

  let quantity = $state(1)
</script>

<div class="flex flex-col items-center gap-4">
  <AddToCartButton
    price={29}
    {quantity}
    onQuantityChange={(q) => (quantity = q)}
    itemName="Kerf cap"
  />
  <button
    type="button"
    class="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4"
    onclick={() => (quantity = 0)}
  >
    Empty the cart
  </button>
</div>
