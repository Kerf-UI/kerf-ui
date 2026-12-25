import { WarpBackground } from '../warp-background'

export default function WarpBackgroundDefault() {
  return (
    <WarpBackground className="bg-background w-full">
      <div className="bg-card text-card-foreground mx-auto flex w-full max-w-80 flex-col gap-2 rounded-lg border p-4">
        <h3 className="font-semibold">Release 2.4 is live</h3>
        <p className="text-muted-foreground text-sm">
          Every component now ships for React and Svelte, with the same props and the same look.
        </p>
      </div>
    </WarpBackground>
  )
}
