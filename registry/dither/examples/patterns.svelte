<script lang="ts">
  import Dither from '../dither.svelte'
  import { DITHER_PATTERNS } from '../dither.core'
</script>

<div class="grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
  {#each DITHER_PATTERNS as pattern (pattern)}
    <div
      class="bg-background relative flex aspect-4/3 items-end overflow-hidden rounded-lg border p-2 select-none"
    >
      <Dither {pattern} />
      <code
        class="bg-background/80 text-foreground relative rounded-md border px-1.5 py-0.5 font-mono text-xs backdrop-blur"
      >
        {pattern}
      </code>
    </div>
  {/each}
</div>
