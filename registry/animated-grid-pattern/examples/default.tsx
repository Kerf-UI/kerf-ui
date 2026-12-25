import { AnimatedGridPattern } from '../animated-grid-pattern'

export default function AnimatedGridPatternDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border p-20">
      <AnimatedGridPattern
        numSquares={30}
        maxOpacity={0.1}
        duration={3}
        repeatDelay={1}
        className="inset-x-0 inset-y-[-30%] h-[200%] skew-y-12 mask-[radial-gradient(500px_circle_at_center,white,transparent)]"
      />
    </div>
  )
}
