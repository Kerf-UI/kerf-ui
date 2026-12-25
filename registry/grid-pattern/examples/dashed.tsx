import { GridPattern } from '../grid-pattern'

export default function GridPatternDashed() {
  return (
    <div className="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
      <GridPattern
        width={30}
        height={30}
        strokeDasharray="4 2"
        className="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
      />
    </div>
  )
}
