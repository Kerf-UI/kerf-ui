<script lang="ts">
  import NumberTicker from '../number-ticker.svelte'
</script>

<div
  class="bg-background flex h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <div class="flex items-baseline">
    <NumberTicker
      value={99.98}
      decimalPlaces={2}
      class="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
    />
    <span class="text-muted-foreground font-sans text-4xl font-medium">%</span>
  </div>
</div>
