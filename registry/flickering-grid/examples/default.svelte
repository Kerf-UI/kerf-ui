<script lang="ts">
  import FlickeringGrid from '../flickering-grid.svelte'
</script>

<div class="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
  <FlickeringGrid
    class="absolute inset-0"
    squareSize={4}
    gridGap={6}
    color="var(--muted-foreground)"
    maxOpacity={0.5}
    flickerChance={0.1}
  />
</div>
