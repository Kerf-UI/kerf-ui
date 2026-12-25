import { DitherSphere } from '../dither-sphere'

export default function DitherSphereDefault() {
  return (
    <DitherSphere className="h-72 w-full rounded-lg border md:h-[500px]">
      <div className="flex size-full items-end p-8">
        <p className="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight">
          One bit of light.
        </p>
      </div>
    </DitherSphere>
  )
}
