<script lang="ts">
  import AnimatedGroup from '../animated-group.svelte'

  const features = [
    ['Two frameworks', 'React 19 and Svelte 5, same behaviour.'],
    ['Copy and own', 'The code lands in your project.'],
    ['Themeable', 'Every colour is a token.'],
    ['Accessible', 'Keyboard and screen reader first.'],
    ['Typed', 'Props documented and checked.'],
    ['Light', 'No runtime dependency you did not ask for.'],
  ]
  let run = $state(0)
</script>

<div class="flex w-full max-w-xl flex-col items-end gap-3">
  <button
    type="button"
    onclick={() => run++}
    class="text-muted-foreground hover:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2 py-1 text-sm outline-none focus-visible:ring-2"
  >
    Replay
  </button>
  {#key run}
    <AnimatedGroup when="mount" class="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
      {#each features as [title, text] (title)}
        <div class="border-border bg-card flex flex-col gap-1 rounded-lg border p-3">
          <h3 class="text-foreground text-sm font-medium">{title}</h3>
          <p class="text-muted-foreground text-xs">{text}</p>
        </div>
      {/each}
    </AnimatedGroup>
  {/key}
</div>
