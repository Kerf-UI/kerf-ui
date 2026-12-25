import { Crt } from '../crt'

export default function CrtOverlay() {
  return (
    <Crt
      className="bg-card h-72 w-full rounded-lg border md:h-[500px]"
      background="#050505"
      curvature={0.08}
      scanlineStrength={0.35}
    >
      <div className="flex size-full flex-col justify-between p-8 font-mono">
        <p className="text-muted-foreground text-sm">TERMINAL 04 / READY</p>
        <p className="text-foreground max-w-sm text-3xl leading-tight font-semibold tracking-tight">
          The glass goes over whatever you put behind it.
        </p>
      </div>
    </Crt>
  )
}
