import { Globe, type GlobeArc, type GlobeMarker } from '../globe'

const markers: GlobeMarker[] = [
  { location: [48.8566, 2.3522], size: 0.12 },
  { location: [40.7128, -74.006], size: 0.1 },
  { location: [35.6762, 139.6503], size: 0.1 },
  { location: [-33.8688, 151.2093], size: 0.09 },
  { location: [-23.5505, -46.6333], size: 0.09 },
]

const arcs: GlobeArc[] = [
  { from: [48.8566, 2.3522], to: [40.7128, -74.006] },
  { from: [48.8566, 2.3522], to: [35.6762, 139.6503] },
  { from: [35.6762, 139.6503], to: [-33.8688, 151.2093] },
  { from: [40.7128, -74.006], to: [-23.5505, -46.6333] },
]

export default function GlobeArcs() {
  return (
    <div className="bg-background rounded-lg border p-6">
      <Globe className="max-w-md" markers={markers} arcs={arcs} speed={0.12} />
    </div>
  )
}
