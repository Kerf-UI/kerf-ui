<script lang="ts">
  import IconCloud from '../icon-cloud.svelte'
  import type { IconCloudItem } from '../icon-cloud.core'

  const items: IconCloudItem[] = [
    { label: 'Tile 1', src: '/examples/icon-cloud/tile-1.svg' },
    { label: 'Tile 2', src: '/examples/icon-cloud/tile-2.svg' },
    { label: 'Tile 3', src: '/examples/icon-cloud/tile-3.svg' },
    { label: 'Tile 4', src: '/examples/icon-cloud/tile-4.svg' },
    { label: 'Tile 5', src: '/examples/icon-cloud/tile-5.svg' },
    { label: 'Tile 6', src: '/examples/icon-cloud/tile-6.svg' },
    { label: 'Tile 7', src: '/examples/icon-cloud/tile-7.svg' },
    { label: 'Tile 8', src: '/examples/icon-cloud/tile-8.svg' },
    { label: 'Tile 9', src: '/examples/icon-cloud/tile-9.svg' },
    { label: 'Tile 10', src: '/examples/icon-cloud/tile-10.svg' },
    { label: 'Tile 11', src: '/examples/icon-cloud/tile-11.svg' },
    { label: 'Tile 12', src: '/examples/icon-cloud/tile-12.svg' },
  ]
</script>

<div class="bg-background rounded-lg border p-4">
  <IconCloud {items} />
</div>
