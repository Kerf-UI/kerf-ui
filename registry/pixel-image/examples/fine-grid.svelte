<script lang="ts">
  import PixelImage from '../pixel-image.svelte'

  let run = $state(0)
</script>

<div class="flex flex-col items-center gap-4">
  {#key run}
    <PixelImage
      src="/examples/pixel-image/dusk.svg"
      alt="A low sun setting over a violet sea"
      grid="12x12"
      grayscaleAnimation={false}
      pixelFadeInDuration={600}
      maxAnimationDelay={1400}
      class="w-64"
    />
  {/key}
  <button
    type="button"
    onclick={() => run++}
    class="border-border bg-secondary text-secondary-foreground hover:bg-accent focus-visible:ring-ring rounded-md border px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
  >
    Replay
  </button>
</div>
