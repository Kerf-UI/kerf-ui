import { Dither } from '../dither'

export default function DitherHorizon() {
  return (
    <section className="bg-background relative isolate flex h-[420px] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border px-4 pb-28 text-center select-none md:h-[500px] md:gap-6 md:px-6 md:pb-24">
      <Dither
        pattern="horizon"
        colors={['var(--border)', 'var(--primary)', 'var(--foreground)']}
        className="-z-10"
      />
      <h1 className="text-foreground max-w-xl text-3xl font-semibold tracking-tighter text-balance sm:text-4xl md:text-6xl">
        Light, rendered one dot at a time
      </h1>
      <p className="text-muted-foreground max-w-md text-sm text-balance md:text-base">
        An ordered dither that follows your theme and your brand colours.
      </p>
      <div className="flex flex-wrap justify-center gap-2 md:gap-3">
        <button
          type="button"
          className="bg-foreground text-background h-9 rounded-full px-4 text-sm font-medium whitespace-nowrap md:h-10 md:px-5"
        >
          Get started
        </button>
        <button
          type="button"
          className="bg-background/80 text-foreground h-9 rounded-full border px-4 text-sm font-medium whitespace-nowrap backdrop-blur md:h-10 md:px-5"
        >
          Learn more
        </button>
      </div>
    </section>
  )
}
