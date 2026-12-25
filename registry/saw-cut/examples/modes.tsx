import { SawCut } from '../saw-cut'

function Card() {
  return (
    <div className="bg-background text-foreground flex size-full items-center justify-center">
      <div className="bg-card border-border w-72 rounded-md border p-6">
        <p className="text-xl font-semibold">Friday, 19:30</p>
        <p className="text-muted-foreground mt-1 text-sm">Table for four, by the window.</p>
        <p className="bg-primary text-primary-foreground mt-5 rounded-md px-4 py-2 text-center text-sm font-medium">
          Confirm the table
        </p>
      </div>
    </div>
  )
}

/** The same card in light and in dark, on either side of the cut. */
export default function Modes() {
  return (
    <SawCut
      className="h-80 w-full max-w-2xl rounded-md"
      sliderLabel="Light and dark"
      before={
        <div data-theme="kerf" data-mode="light" className="size-full">
          <Card />
        </div>
      }
      after={
        <div data-theme="kerf" data-mode="dark" className="size-full">
          <Card />
        </div>
      }
    />
  )
}
