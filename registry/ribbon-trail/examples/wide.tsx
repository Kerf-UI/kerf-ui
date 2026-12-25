import { RibbonTrail } from '../ribbon-trail'

export default function RibbonTrailWide() {
  return (
    <div className="bg-card h-[360px] w-full overflow-hidden rounded-lg border">
      <RibbonTrail width={56} length={64} autopilot={false} />
    </div>
  )
}
