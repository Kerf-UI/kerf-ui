<script lang="ts">
  import OrbitingCircles from '../orbiting-circles.svelte'

  const tones = [
    'bg-primary',
    'bg-highlight',
    'bg-foreground/60',
    'bg-primary/50',
    'bg-highlight/50',
    'bg-foreground/30',
  ]
</script>

<div class="relative flex h-[420px] w-full items-center justify-center overflow-hidden">
  <span class="text-foreground text-2xl font-semibold tracking-tight">Kerf</span>
  <OrbitingCircles path={false} radius={120} iconSize={14} duration={18}>
    {#each tones as tone (tone)}
      <span class="{tone} size-full rounded-full"></span>
    {/each}
  </OrbitingCircles>
  <OrbitingCircles radius={170} iconSize={10} duration={30} reverse>
    {#each tones.slice(0, 4) as tone (tone)}
      <span class="{tone} size-full rounded-full"></span>
    {/each}
  </OrbitingCircles>
</div>
