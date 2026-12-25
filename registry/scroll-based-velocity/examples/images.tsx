import { ScrollVelocityRow } from '../scroll-based-velocity'

const tile = 'relative h-40 w-60 shrink-0 overflow-hidden rounded-lg'

const rowA = [
  <div key="a1" className={`${tile} bg-primary`}>
    <div className="bg-highlight absolute -right-8 -bottom-10 size-40 rounded-full" />
  </div>,
  <div key="a2" className={`${tile} bg-secondary border`}>
    <div className="bg-primary/70 absolute top-6 left-8 size-24 rounded-full" />
    <div className="bg-highlight/70 absolute top-10 left-20 size-24 rounded-full" />
  </div>,
  <div key="a3" className={`${tile} bg-highlight`}>
    <div className="bg-primary absolute inset-x-0 bottom-0 h-20 rounded-t-full" />
  </div>,
]

const rowB = [
  <div key="b1" className={`${tile} bg-card border`}>
    <div className="absolute inset-6 flex flex-col justify-between">
      <div className="bg-primary h-3 w-2/3 rounded-full" />
      <div className="bg-highlight h-3 w-full rounded-full" />
      <div className="bg-foreground/20 h-3 w-1/2 rounded-full" />
    </div>
  </div>,
  <div key="b2" className={`${tile} bg-foreground`}>
    <div className="border-background absolute top-1/2 left-1/2 size-24 -translate-1/2 rounded-full border-[10px]" />
  </div>,
  <div key="b3" className={`${tile} bg-primary/20 border`}>
    <div className="bg-primary absolute -top-10 -left-10 size-32 rounded-full" />
    <div className="bg-highlight absolute -right-6 -bottom-6 size-24 rounded-full" />
  </div>,
]

export default function ScrollVelocityImages() {
  return (
    <div className="bg-background flex min-h-[320px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border py-10">
      <div className="flex w-full flex-col gap-4">
        <ScrollVelocityRow baseVelocity={40} direction={1} gap="1rem">
          <div className="flex gap-4">{rowA}</div>
        </ScrollVelocityRow>
        <ScrollVelocityRow baseVelocity={40} direction={-1} gap="1rem">
          <div className="flex gap-4">{rowB}</div>
        </ScrollVelocityRow>
      </div>
    </div>
  )
}
