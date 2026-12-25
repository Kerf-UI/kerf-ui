<script lang="ts">
  import NoiseTexture from '../noise-texture.svelte'
</script>

<div
  class="bg-muted relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border"
>
  <NoiseTexture
    class="absolute inset-0 mask-[radial-gradient(420px_circle_at_center,white,transparent)]"
  />
</div>
