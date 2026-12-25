import { MeshGradient } from '../mesh-gradient'

export default function MeshGradientDefault() {
  return (
    <MeshGradient className="h-72 w-full rounded-lg border md:h-[500px]">
      <div className="flex size-full items-end p-8">
        <p className="text-foreground max-w-sm text-3xl leading-tight font-semibold tracking-tight">
          Colour that drifts, slowly.
        </p>
      </div>
    </MeshGradient>
  )
}
