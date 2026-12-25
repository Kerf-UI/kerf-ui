import { Globe } from '../globe'

export default function GlobeDefault() {
  return (
    <div className="bg-background overflow-hidden rounded-lg border px-6 pt-10 pb-6">
      <div className="text-center">
        <p className="text-foreground text-2xl font-semibold">Everywhere your users are</p>
        <p className="text-muted-foreground mt-1 text-sm">Drag to turn the globe.</p>
      </div>
      <Globe className="mt-6 max-w-md" />
    </div>
  )
}
