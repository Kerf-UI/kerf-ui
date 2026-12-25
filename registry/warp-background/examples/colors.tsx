import { WarpBackground } from '../warp-background'

export default function WarpBackgroundColors() {
  return (
    <WarpBackground
      className="bg-background w-full"
      beamsPerSide={4}
      beamSize={8}
      beamDuration={4}
      perspective={160}
      beamColors={['oklch(0.72 0.19 20)', 'oklch(0.8 0.17 150)', 'oklch(0.7 0.16 260)']}
    >
      <div className="bg-card text-card-foreground mx-auto flex w-full max-w-80 flex-col gap-2 rounded-lg border p-4">
        <h3 className="font-semibold">Your own palette</h3>
        <p className="text-muted-foreground text-sm">
          Pass any CSS colours: each beam picks one of them.
        </p>
      </div>
    </WarpBackground>
  )
}
