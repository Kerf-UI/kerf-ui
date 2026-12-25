import { ScrollVelocityRow } from '../scroll-based-velocity'

export default function ScrollVelocityText() {
  return (
    <div className="bg-background flex min-h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border py-10">
      <div className="text-foreground flex w-full flex-col gap-2 text-5xl font-bold tracking-tighter md:text-7xl">
        <ScrollVelocityRow baseVelocity={90} direction={1}>
          Copy it. Own it. Change it.
        </ScrollVelocityRow>
        <ScrollVelocityRow baseVelocity={90} direction={-1} className="text-primary">
          React and Svelte, side by side.
        </ScrollVelocityRow>
      </div>
    </div>
  )
}
