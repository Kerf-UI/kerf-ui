<script lang="ts">
  import AnimatedGroup from '../animated-group.svelte'

  const rows = [
    ['Build finished', 'main, 41 seconds ago'],
    ['Dark mode published', 'Registry, 3 minutes ago'],
    ['12 components updated', 'Docs, 1 hour ago'],
    ['New contributor', 'Pull request merged, today'],
  ]
</script>

<AnimatedGroup
  as="ul"
  preset="slide"
  direction="left"
  stagger={90}
  when="mount"
  class="border-border bg-card divide-border w-full max-w-sm divide-y rounded-lg border"
>
  {#each rows as [title, meta] (title)}
    <li class="flex flex-col gap-0.5 px-4 py-3">
      <span class="text-foreground text-sm font-medium">{title}</span>
      <span class="text-muted-foreground text-xs">{meta}</span>
    </li>
  {/each}
</AnimatedGroup>
