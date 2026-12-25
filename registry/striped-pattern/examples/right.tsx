import { StripedPattern } from '../striped-pattern'

export default function StripedPatternRight() {
  return (
    <div className="relative flex h-[300px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <StripedPattern direction="right" />
    </div>
  )
}
