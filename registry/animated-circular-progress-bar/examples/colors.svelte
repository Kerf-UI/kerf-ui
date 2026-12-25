<script lang="ts">
  import AnimatedCircularProgressBar from '../animated-circular-progress-bar.svelte'
</script>

<div class="flex flex-wrap items-center justify-center gap-8">
  <AnimatedCircularProgressBar value={72} class="size-32 text-2xl" aria-label="Storage" />
  <AnimatedCircularProgressBar
    value={45}
    color="var(--highlight)"
    class="size-32 text-2xl"
    aria-label="Bandwidth"
  />
  <AnimatedCircularProgressBar
    value={91}
    color="var(--destructive)"
    class="size-32 text-2xl"
    aria-label="Memory"
  />
</div>
