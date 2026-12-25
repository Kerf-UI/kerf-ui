<script lang="ts">
  import Particles from '../particles.svelte'
</script>

<div
  class="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border"
>
  <span
    class="pointer-events-none z-10 text-center text-7xl leading-tight font-semibold whitespace-pre-wrap"
  >
    Move your pointer
  </span>
  <Particles quantity={160} staticity={30} ease={60} size={0.8} vy={-0.15} color="var(--primary)" />
</div>
