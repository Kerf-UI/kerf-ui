import { DottedMap, type DottedMapMarker } from '../dotted-map'

const markers: DottedMapMarker[] = [
  { lat: 48.8566, lng: 2.3522, size: 0.9, label: 'Paris' },
  { lat: 40.7128, lng: -74.006, size: 0.9, label: 'New York' },
  { lat: 35.6762, lng: 139.6503, size: 0.9, label: 'Tokyo' },
]

export default function DottedMapLabels() {
  return (
    <div className="bg-background relative h-[420px] w-full overflow-hidden rounded-lg border">
      <div className="to-background absolute inset-0 bg-radial from-transparent to-130%" />
      <DottedMap markers={markers} pulse aria-label="Offices in Paris, New York and Tokyo" />
    </div>
  )
}
