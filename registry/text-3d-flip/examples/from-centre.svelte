<script lang="ts">
  import Text3DFlip from '../text-3d-flip.svelte'
</script>

<Text3DFlip
  class="text-primary text-4xl font-semibold tracking-tight sm:text-6xl"
  rotateDirection="right"
  staggerFrom="center"
  staggerDuration={0.06}
  text="Hover to turn"
/>
