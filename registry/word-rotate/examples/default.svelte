<script lang="ts">
  import WordRotate from '../word-rotate.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <WordRotate
    words={['Word', 'Rotate']}
    class="text-foreground text-5xl font-bold tracking-tight md:text-6xl"
  />
</div>
