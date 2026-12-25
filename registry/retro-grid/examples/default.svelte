<script lang="ts">
  import RetroGrid from '../retro-grid.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <span
    class="text-foreground pointer-events-none z-10 text-center text-7xl leading-none font-bold tracking-tighter"
  >
    Retro Grid
  </span>
  <RetroGrid />
</div>
