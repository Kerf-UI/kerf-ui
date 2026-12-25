<script lang="ts">
  import SlidingNumber from '../sliding-number.svelte'

  let count = $state(128)
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <div class="flex items-center gap-6">
    <button
      type="button"
      aria-label="Decrease"
      class="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring flex size-10 items-center justify-center rounded-md border text-xl leading-none transition-colors outline-none focus-visible:ring-2"
      onclick={() => count--}
    >
      −
    </button>
    <SlidingNumber
      value={count}
      class="text-foreground min-w-[3ch] justify-center text-6xl font-semibold"
    />
    <button
      type="button"
      aria-label="Increase"
      class="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring flex size-10 items-center justify-center rounded-md border text-xl leading-none transition-colors outline-none focus-visible:ring-2"
      onclick={() => count++}
    >
      +
    </button>
  </div>
</div>
