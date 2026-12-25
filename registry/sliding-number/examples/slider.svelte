<script lang="ts">
  import SlidingNumber from '../sliding-number.svelte'

  const PRICE = 12
  let seats = $state(24)
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <div class="flex w-full max-w-sm flex-col gap-6">
    <div class="flex items-baseline justify-between gap-4">
      <p class="text-muted-foreground text-sm">
        <SlidingNumber value={seats} class="text-foreground font-medium" /> seats
      </p>
      <p class="text-foreground flex items-baseline text-4xl font-semibold">
        <span class="text-muted-foreground mr-1 text-2xl">$</span>
        <SlidingNumber value={seats * PRICE} groupSeparator="," />
        <span class="text-muted-foreground ml-1 text-sm font-normal">/ month</span>
      </p>
    </div>
    <input
      type="range"
      aria-label="Seats"
      min={1}
      max={500}
      bind:value={seats}
      class="accent-primary w-full"
    />
  </div>
</div>
