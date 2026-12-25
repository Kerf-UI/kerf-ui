import { DotPattern } from '../dot-pattern'

export default function DotPatternGlow() {
  return (
    <div className="relative flex h-[500px] w-full items-center justify-center overflow-hidden">
      <DotPattern
        glow
        className="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
      />
    </div>
  )
}
