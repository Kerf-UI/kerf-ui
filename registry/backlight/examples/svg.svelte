<script lang="ts">
  import Backlight from '../backlight.svelte'

  // One id per instance: a duplicate id elsewhere on the page would win.
  const id = $props.id()

  const tiles = [
    { label: 'Primary', from: 'var(--primary)', to: 'var(--destructive)' },
    { label: 'Highlight', from: 'var(--highlight)', to: 'var(--ring)' },
    { label: 'Mixed', from: 'var(--primary)', to: 'var(--highlight)' },
  ]
</script>

<Backlight blur={10} saturation={4}>
  <div class="flex gap-10">
    {#each tiles as tile (tile.label)}
      <svg class="size-16" viewBox="0 0 64 64" role="img" aria-label={tile.label}>
        <defs>
          <linearGradient id="{id}-{tile.label}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style:stop-color={tile.from} />
            <stop offset="1" style:stop-color={tile.to} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#{id}-{tile.label})" />
        <path
          d="M20 40 32 18l12 22H20Z"
          class="stroke-background fill-none"
          stroke-width="3.5"
          stroke-linejoin="round"
        />
      </svg>
    {/each}
  </div>
</Backlight>
