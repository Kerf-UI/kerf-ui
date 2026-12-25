<script lang="ts">
  import PaperReceipt from '../paper-receipt.svelte'

  const items = [
    { name: 'CROISSANT', price: 1.4 },
    { name: 'PAIN AU CHOCOLAT', price: 1.6 },
    { name: 'BAGUETTE TRADITION', price: 1.3 },
  ]
</script>

<div class="flex min-h-[560px] w-full justify-center px-6 py-12">
  <PaperReceipt
    store="BOULANGERIE DU PORT"
    address="3 QUAI DES MARINS, SAINT-MALO"
    date="2026-03-14 08:05"
    orderId="#B-0317"
    {items}
    taxRate={0.055}
    currency="€"
    seed={21}
    defaultOpen
  />
</div>
