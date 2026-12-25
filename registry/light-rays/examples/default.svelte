<script lang="ts">
  import LightRays from '../light-rays.svelte'
</script>

<div class="relative h-[500px] w-full overflow-hidden rounded-lg border">
  <div
    class="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 text-center"
  >
    <p class="text-muted-foreground text-xs font-semibold tracking-[0.35em] uppercase">
      Ambient glow
    </p>
    <h1 class="text-foreground text-4xl font-bold md:text-5xl">Light Rays</h1>
    <p class="text-muted-foreground max-w-md text-sm md:text-base">
      Drop this component into any container and it will fill the space with softly animated light
      rays shining from above.
    </p>
  </div>
  <LightRays />
</div>
