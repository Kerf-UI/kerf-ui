<script lang="ts">
  import Particles from '../particles.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <span
    class="pointer-events-none z-10 text-center text-7xl leading-tight font-semibold whitespace-pre-wrap"
  >
    Particles
  </span>
  <Particles class="text-foreground" quantity={140} ease={80} size={0.6} color="currentColor" />
</div>
