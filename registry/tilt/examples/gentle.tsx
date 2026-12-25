import { Tilt } from '../tilt'

export default function TiltGentle() {
  return (
    <Tilt rotation={4} reverse stiffness={120} damping={18} className="w-full max-w-sm rounded-xl">
      <div className="border-border bg-card rounded-[inherit] border p-5">
        <p className="text-foreground text-base font-semibold">Quarterly summary</p>
        <p className="text-muted-foreground mt-1 text-sm">
          A small angle and a reversed lean feel like pressing into the surface.
        </p>
        <div className="bg-muted mt-4 h-2 overflow-hidden rounded-full">
          <div className="bg-primary h-full w-2/3" />
        </div>
      </div>
    </Tilt>
  )
}
