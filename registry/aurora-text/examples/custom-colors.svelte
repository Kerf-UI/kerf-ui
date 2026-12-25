<script lang="ts">
  import AuroraText from '../aurora-text.svelte'

  const colors = [
    'var(--highlight)',
    'color-mix(in oklab, var(--highlight) 50%, var(--foreground))',
    'var(--primary)',
    'var(--highlight)',
  ]
</script>

<div
  class="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6"
>
  <h1 class="text-foreground text-center text-4xl font-bold tracking-tighter md:text-6xl">
    Ship <AuroraText speed={2} {colors}>faster</AuroraText>
  </h1>
</div>
