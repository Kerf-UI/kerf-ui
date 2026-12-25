<script lang="ts">
  import HexagonPattern from '../hexagon-pattern.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border p-20"
>
  <HexagonPattern
    radius={40}
    x={-1}
    y={-1}
    class="[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)]"
  />
</div>
