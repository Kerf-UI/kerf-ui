<script lang="ts">
  import WordRotate from '../word-rotate.svelte'
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <h3 class="text-foreground text-3xl font-semibold tracking-tight md:text-5xl">
    Components for
    <WordRotate
      words={['React', 'Svelte', 'your next idea']}
      duration={2000}
      class="text-primary"
    />
  </h3>
</div>
