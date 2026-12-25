<script lang="ts">
  import StripedPattern from '../striped-pattern.svelte'
</script>

<div
  class="relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <StripedPattern class="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]" />
</div>
