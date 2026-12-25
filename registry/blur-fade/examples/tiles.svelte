<script lang="ts">
  import BlurFade from '../blur-fade.svelte'

  // Drawn tiles instead of photos: a ground, one shape, in theme tokens.
  const tiles = [
    { ratio: 'aspect-[4/3]', ground: 'bg-primary/15', shape: 'circle' },
    { ratio: 'aspect-[3/4]', ground: 'bg-highlight/15', shape: 'bars' },
    { ratio: 'aspect-[4/3]', ground: 'bg-secondary', shape: 'arc' },
    { ratio: 'aspect-[3/4]', ground: 'bg-primary/15', shape: 'bars' },
    { ratio: 'aspect-[4/3]', ground: 'bg-highlight/15', shape: 'circle' },
    { ratio: 'aspect-[3/4]', ground: 'bg-secondary', shape: 'arc' },
    { ratio: 'aspect-[4/3]', ground: 'bg-secondary', shape: 'bars' },
    { ratio: 'aspect-[3/4]', ground: 'bg-primary/15', shape: 'circle' },
    { ratio: 'aspect-[4/3]', ground: 'bg-highlight/15', shape: 'arc' },
  ]
</script>

<div class="grid w-full max-w-md grid-cols-3 items-center gap-3">
  {#each tiles as tile, i (i)}
    <BlurFade delay={0.1 + i * 0.06} inView>
      <div class="{tile.ratio} {tile.ground} border-border overflow-hidden rounded-md border">
        <svg
          viewBox="0 0 100 100"
          class="size-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          {#if tile.shape === 'circle'}
            <circle cx="62" cy="40" r="26" fill="currentColor" class="text-primary" />
            <circle cx="34" cy="68" r="14" fill="currentColor" class="text-highlight" />
          {:else if tile.shape === 'bars'}
            <rect
              x="18"
              y="20"
              width="14"
              height="60"
              rx="3"
              fill="currentColor"
              class="text-primary"
            />
            <rect
              x="43"
              y="34"
              width="14"
              height="46"
              rx="3"
              fill="currentColor"
              class="text-highlight"
            />
            <rect
              x="68"
              y="48"
              width="14"
              height="32"
              rx="3"
              fill="currentColor"
              class="text-foreground/60"
            />
          {:else}
            <path d="M14 78a36 36 0 0 1 72 0z" fill="currentColor" class="text-highlight" />
            <path d="M30 78a20 20 0 0 1 40 0z" fill="currentColor" class="text-primary" />
          {/if}
        </svg>
      </div>
    </BlurFade>
  {/each}
</div>
