<script lang="ts">
  import SparklesText from '../sparkles-text.svelte'

  const colors = ['var(--foreground)', 'var(--primary)', 'var(--highlight)']
</script>

<div
  class="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <SparklesText {colors} count={18} class="text-primary text-5xl tracking-tighter md:text-7xl">
    Make it shine
  </SparklesText>
</div>
