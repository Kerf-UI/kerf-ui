<script lang="ts">
  import TypingAnimation from '../typing-animation.svelte'

  const styles = ['line', 'block', 'underscore'] as const
</script>

<div
  class="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8"
>
  <ul class="space-y-4">
    {#each styles as cursorStyle (cursorStyle)}
      <li class="text-foreground flex items-baseline gap-4 text-2xl">
        <span class="text-muted-foreground w-28 text-sm">{cursorStyle}</span>
        <TypingAnimation {cursorStyle} loop words={['Hello, world.', 'Hello, Kerf.']} />
      </li>
    {/each}
  </ul>
</div>
