import { LineTunnel } from '../line-tunnel'

export default function LineTunnelRings() {
  return (
    <LineTunnel className="h-72 w-full rounded-lg border md:h-[500px]" spokes={0} rings={1.4}>
      <div className="flex size-full items-end p-8">
        <p className="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight">
          Keep going.
        </p>
      </div>
    </LineTunnel>
  )
}
