import { InteractiveGridPattern } from '../interactive-grid-pattern'

export default function InteractiveGridPatternSmallCells() {
  return (
    <div className="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <InteractiveGridPattern
        width={20}
        height={20}
        squares={[80, 80]}
        className="[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]"
        squaresClassName="hover:fill-primary"
      />
    </div>
  )
}
