<script lang="ts">
  import GridPattern from '../grid-pattern.svelte'
</script>

<div class="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
  <GridPattern
    width={30}
    height={30}
    strokeDasharray="4 2"
    class="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
  />
</div>
