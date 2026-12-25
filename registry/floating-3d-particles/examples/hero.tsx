import { Floating3DParticles } from '../floating-3d-particles'

export default function Floating3DParticlesHero() {
  return (
    <div className="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <Floating3DParticles className="text-foreground" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight md:text-5xl">Build something magical</h2>
        <p className="text-muted-foreground max-w-xl text-base md:text-lg">
          A pseudo-3D particle background that stays behind your content, with continuous rotation
          and a slow upward drift.
        </p>
        <button
          type="button"
          className="bg-foreground text-background focus-visible:ring-ring inline-flex h-11 items-center gap-2 rounded-lg px-6 font-medium transition-opacity outline-none hover:opacity-90 focus-visible:ring-2"
        >
          Get started
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  )
}
