import { LightRays } from '../light-rays'

export default function LightRaysDefault() {
  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-lg border">
      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-muted-foreground text-xs font-semibold tracking-[0.35em] uppercase">
          Ambient glow
        </p>
        <h1 className="text-foreground text-4xl font-bold md:text-5xl">Light Rays</h1>
        <p className="text-muted-foreground max-w-md text-sm md:text-base">
          Drop this component into any container and it will fill the space with softly animated
          light rays shining from above.
        </p>
      </div>
      <LightRays />
    </div>
  )
}
