<script lang="ts">
  import ProgressiveBlur from '../progressive-blur.svelte'

  const tiles = ['Paper', 'Night', 'Dusk', 'Ember', 'Tide', 'Moss', 'Ash', 'Salt']
</script>

<div class="border-border bg-card relative h-72 w-full max-w-sm overflow-hidden rounded-xl border">
  <div class="grid h-full grid-cols-2 gap-3 overflow-y-auto px-4 py-16">
    {#each tiles as name, i (name)}
      <div
        class="border-border flex h-28 items-end rounded-lg border p-3"
        style:background="linear-gradient({135 + i * 25}deg, color-mix(in oklab, var({i % 2
          ? '--highlight'
          : '--primary'}) 60%, var(--card)), var(--card))"
      >
        <span class="text-foreground text-sm font-medium">{name}</span>
      </div>
    {/each}
  </div>
  <ProgressiveBlur position="both" height="22%" blurLevels={[1, 3, 8, 16]} />
</div>
