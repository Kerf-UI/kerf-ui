<script lang="ts">
  import Tilt from '../tilt.svelte'
</script>

<Tilt glare rotation={9} class="w-60 rounded-xl">
  <div
    class="border-border from-primary/25 via-card to-highlight/25 flex aspect-[4/3] flex-col justify-between rounded-[inherit] border bg-gradient-to-br p-4"
  >
    <img src="/kerf-mark-black.svg" alt="" class="size-8 dark:hidden" />
    <img src="/kerf-mark-white.svg" alt="" class="hidden size-8 dark:block" />
    <div>
      <p class="text-foreground text-base font-semibold">Kerf Pro</p>
      <p class="text-muted-foreground text-xs">Hover to lean the card toward you.</p>
    </div>
  </div>
</Tilt>
