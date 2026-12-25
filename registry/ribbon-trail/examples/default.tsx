import { RibbonTrail } from '../ribbon-trail'

export default function RibbonTrailDefault() {
  return (
    <div className="bg-card h-[360px] w-full overflow-hidden rounded-lg border">
      <RibbonTrail>
        <div className="flex h-full items-end p-8">
          <p className="text-foreground text-4xl font-semibold tracking-tight">Follow the cut.</p>
        </div>
      </RibbonTrail>
    </div>
  )
}
