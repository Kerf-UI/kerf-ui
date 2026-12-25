<script lang="ts">
  import StripedPattern from '../striped-pattern.svelte'
</script>

<div
  class="relative flex h-[300px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <StripedPattern class="stroke-[0.3] [stroke-dasharray:8,4]" />
</div>
