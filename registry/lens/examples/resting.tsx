import { Lens } from '../lens'

export default function LensResting() {
  return (
    <figure className="border-border bg-card w-full max-w-sm overflow-hidden rounded-xl border">
      <Lens
        defaultPosition={{ x: 170, y: 160 }}
        zoomFactor={2}
        lensSize={140}
        className="rounded-none"
      >
        <img
          src="/examples/lens/prism.svg"
          alt="A beam of white light split by a prism into an amber and a blue band, with margin notes"
          className="block aspect-[4/3] w-full object-cover"
          draggable={false}
        />
      </Lens>
      <figcaption className="p-4">
        <p className="text-foreground text-lg font-semibold">A resting lens</p>
        <p className="text-muted-foreground text-sm">
          It waits on the prism and follows you while you hover, then settles back.
        </p>
      </figcaption>
    </figure>
  )
}
