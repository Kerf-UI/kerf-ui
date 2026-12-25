<script lang="ts">
  import { onMount } from 'svelte'
  import SlidingNumber from '../sliding-number.svelte'

  let now = $state<Date | null>(null)

  onMount(() => {
    now = new Date()
    const id = setInterval(() => (now = new Date()), 1000)
    return () => clearInterval(id)
  })
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <div class="text-foreground flex items-baseline text-6xl font-semibold">
    <SlidingNumber value={now?.getHours() ?? 0} minDigits={2} />
    <span class="text-muted-foreground px-1">:</span>
    <SlidingNumber value={now?.getMinutes() ?? 0} minDigits={2} />
    <span class="text-muted-foreground px-1">:</span>
    <SlidingNumber value={now?.getSeconds() ?? 0} minDigits={2} />
  </div>
</div>
