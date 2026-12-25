import { DitherSphere } from '../dither-sphere'

export default function DitherSphereCoarse() {
  return (
    <DitherSphere
      className="h-72 w-full rounded-lg border md:h-[500px]"
      pixel={6}
      texture={0.7}
      size={0.4}
    >
      <div className="flex size-full items-end p-8">
        <p className="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight">
          One bit of light.
        </p>
      </div>
    </DitherSphere>
  )
}
