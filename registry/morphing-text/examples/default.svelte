<script lang="ts">
  import MorphingText from '../morphing-text.svelte'

  const texts = ['Hello', 'Morphing', 'Text', 'Animation', 'Kerf', 'Smooth', 'Transition']
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <MorphingText {texts} />
</div>
