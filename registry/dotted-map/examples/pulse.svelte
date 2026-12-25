<script lang="ts">
  import DottedMap from '../dotted-map.svelte'
  import type { DottedMapMarker } from '../dotted-map.core'

  const markers: DottedMapMarker[] = [
    { lat: 37.5665, lng: 126.978, size: 0.8 },
    { lat: 40.7128, lng: -74.006, size: 0.8, pulse: false },
    { lat: -33.8688, lng: 151.2093, size: 0.8 },
    { lat: -23.5505, lng: -46.6333, size: 0.8 },
    { lat: 51.5072, lng: -0.1276, size: 0.8, pulse: false },
  ]
</script>

<div class="bg-background relative h-[420px] w-full overflow-hidden rounded-lg border">
  <div class="to-background absolute inset-0 bg-radial from-transparent to-130%"></div>
  <DottedMap {markers} pulse />
</div>
