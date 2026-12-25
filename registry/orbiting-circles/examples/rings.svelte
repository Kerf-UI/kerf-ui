<script lang="ts">
  import OrbitingCircles from '../orbiting-circles.svelte'

  // Small glyphs drawn for Kerf, each on a round tile.
  const inner = [
    '<circle cx="12" cy="12" r="8" /><path d="m10 9 5 3-5 3z" />',
    '<rect x="4" y="6" width="16" height="12" rx="2" /><path d="M8 12h5" />',
    '<path d="m5 12 14-6-6 14-2-6z" />',
  ]
  const outer = [
    '<path d="M5 12h3l2-5 4 10 2-5h3" />',
    '<rect x="4" y="4" width="11" height="11" rx="2" /><rect x="9" y="9" width="11" height="11" rx="2" />',
    '<rect x="4" y="4" width="7" height="16" rx="1.5" /><rect x="14" y="4" width="6" height="16" rx="1.5" />',
    '<path d="M12 4v4m0 8v4M4 12h4m8 0h4" />',
    '<circle cx="7" cy="7" r="1.5" /><circle cx="17" cy="17" r="1.5" /><circle cx="12" cy="12" r="1.5" />',
  ]
</script>

{#snippet glyph(paths: string)}
  <div
    class="border-border bg-card text-muted-foreground flex size-full items-center justify-center rounded-full border"
  >
    <svg
      viewBox="0 0 24 24"
      class="size-1/2"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <!-- why: the glyphs are constants of this example, not user content. -->
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html paths}
    </svg>
  </div>
{/snippet}

<div class="relative flex h-[420px] w-full items-center justify-center overflow-hidden">
  <img src="/kerf-mark-black.svg" alt="Kerf" class="size-14 dark:hidden" /><img
    src="/kerf-mark-white.svg"
    alt="Kerf"
    class="hidden size-14 dark:block"
  />

  <OrbitingCircles iconSize={36} radius={90} duration={24} reverse>
    {#each inner as paths (paths)}
      {@render glyph(paths)}
    {/each}
  </OrbitingCircles>

  <OrbitingCircles iconSize={44} radius={170} duration={36}>
    {#each outer as paths (paths)}
      {@render glyph(paths)}
    {/each}
  </OrbitingCircles>
</div>
