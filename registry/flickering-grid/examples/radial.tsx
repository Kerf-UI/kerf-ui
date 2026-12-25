import { FlickeringGrid } from '../flickering-grid'

export default function FlickeringGridRadial() {
  return (
    <div className="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
      <FlickeringGrid
        className="absolute inset-0 [mask-image:radial-gradient(450px_circle_at_center,white,transparent)]"
        squareSize={4}
        gridGap={6}
        color="var(--highlight)"
        maxOpacity={0.5}
        flickerChance={0.1}
      />
    </div>
  )
}
