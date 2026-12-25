import { GrainFog } from '../grain-fog'

export default function GrainFogHero() {
  return (
    <GrainFog className="h-72 w-full rounded-lg border md:h-[500px]">
      <div className="flex size-full flex-col items-start justify-end gap-3 p-8">
        <h2 className="text-foreground max-w-md text-4xl leading-tight font-semibold tracking-tight">
          Quiet software for loud problems.
        </h2>
        <p className="text-foreground/70 max-w-sm text-sm">
          A fog that drifts behind your headline, with a little film grain.
        </p>
      </div>
    </GrainFog>
  )
}
