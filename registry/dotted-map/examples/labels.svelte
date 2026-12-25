<script lang="ts">
  import DottedMap from '../dotted-map.svelte'
  import type { DottedMapMarker } from '../dotted-map.core'

  const markers: DottedMapMarker[] = [
    { lat: 48.8566, lng: 2.3522, size: 0.9, label: 'Paris' },
    { lat: 40.7128, lng: -74.006, size: 0.9, label: 'New York' },
    { lat: 35.6762, lng: 139.6503, size: 0.9, label: 'Tokyo' },
  ]
</script>

<div class="bg-background relative h-[420px] w-full overflow-hidden rounded-lg border">
  <div class="to-background absolute inset-0 bg-radial from-transparent to-130%"></div>
  <DottedMap {markers} pulse aria-label="Offices in Paris, New York and Tokyo" />
</div>
