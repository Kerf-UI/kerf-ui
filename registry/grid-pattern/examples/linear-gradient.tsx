import { GridPattern } from '../grid-pattern'

export default function GridPatternLinearGradient() {
  return (
    <div className="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
      <GridPattern
        width={20}
        height={20}
        className="[mask-image:linear-gradient(to_bottom_right,white,transparent,transparent)]"
      />
    </div>
  )
}
