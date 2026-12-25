<script lang="ts">
  import Highlighter from '../highlighter.svelte'

  const actions = [
    'highlight',
    'underline',
    'box',
    'circle',
    'strike-through',
    'crossed-off',
  ] as const
</script>

<div
  class="bg-background flex min-h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-8 py-10"
>
  <ul class="text-foreground grid grid-cols-2 gap-x-14 gap-y-9 text-xl font-medium sm:grid-cols-3">
    {#each actions as action (action)}
      <li class="text-center">
        <Highlighter {action} padding={action === 'circle' ? 6 : 3}>{action}</Highlighter>
      </li>
    {/each}
  </ul>
</div>
