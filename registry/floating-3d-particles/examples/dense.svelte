<script lang="ts">
  import Floating3DParticles from '../floating-3d-particles.svelte'
</script>

<div class="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
  <Floating3DParticles color="var(--primary)" depth={0.8} opacity={0.55} quantity={1000} />
</div>
