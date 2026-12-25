<script lang="ts">
  import NumberTicker from '../number-ticker.svelte'
</script>

<div
  class="bg-background flex h-[280px] w-full items-center justify-center gap-12 overflow-hidden rounded-lg border px-6 sm:gap-20"
>
  <div class="flex flex-col items-center gap-2">
    <NumberTicker
      value={100}
      startValue={80}
      class="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
    />
    <p class="text-muted-foreground text-sm">From 80 up to 100</p>
  </div>
  <div class="flex flex-col items-center gap-2">
    <NumberTicker
      value={100}
      startValue={80}
      direction="down"
      delay={0.3}
      class="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
    />
    <p class="text-muted-foreground text-sm">From 100 down to 80</p>
  </div>
</div>
