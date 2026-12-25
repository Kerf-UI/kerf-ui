<script lang="ts">
  import CellWake from '../cell-wake.svelte'
</script>

<div class="bg-card h-72 w-full overflow-hidden rounded-lg border">
  <CellWake>
    <div class="pointer-events-none flex size-full flex-col items-start justify-end p-8">
      <p class="text-muted-foreground text-sm">Move the pointer</p>
      <h3 class="text-foreground text-4xl font-semibold tracking-tight">Leave a trace.</h3>
    </div>
  </CellWake>
</div>
