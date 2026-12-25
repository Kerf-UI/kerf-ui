<script lang="ts">
  import GridPattern from '../grid-pattern.svelte'
</script>

<div class="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
  <GridPattern
    width={20}
    height={20}
    class="[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)]"
  />
</div>
