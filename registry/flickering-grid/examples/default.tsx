import { FlickeringGrid } from '../flickering-grid'

export default function FlickeringGridDefault() {
  return (
    <div className="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
      <FlickeringGrid
        className="absolute inset-0"
        squareSize={4}
        gridGap={6}
        color="var(--muted-foreground)"
        maxOpacity={0.5}
        flickerChance={0.1}
      />
    </div>
  )
}
