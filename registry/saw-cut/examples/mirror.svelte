<!-- Two separate counters: with `mirror`, a press on one side also lands on the other. -->
<script lang="ts">
  import SawCut from '../saw-cut.svelte'

  const counts = $state({ left: 3, right: 3 })
</script>

{#snippet counter(side: 'left' | 'right')}
  <div
    class="bg-background text-foreground flex size-full flex-col items-center justify-center gap-5"
  >
    <p class="text-5xl font-semibold tabular-nums">{counts[side]} cups</p>
    <button
      type="button"
      onclick={() => counts[side]++}
      class="bg-primary text-primary-foreground cursor-pointer rounded-md px-5 py-2.5 text-sm font-medium"
    >
      Add one
    </button>
  </div>
{/snippet}

<SawCut mirror class="h-72 w-full max-w-2xl rounded-md">
  {#snippet before()}
    <div data-theme="kerf" data-mode="light" class="size-full">{@render counter('left')}</div>
  {/snippet}
  {#snippet after()}
    <div data-theme="kerf" data-mode="dark" class="size-full">{@render counter('right')}</div>
  {/snippet}
</SawCut>
