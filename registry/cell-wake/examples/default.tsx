import { CellWake } from '../cell-wake'

export default function Default() {
  return (
    <div className="bg-card h-72 w-full overflow-hidden rounded-lg border">
      <CellWake>
        <div className="pointer-events-none flex size-full flex-col items-start justify-end p-8">
          <p className="text-muted-foreground text-sm">Move the pointer</p>
          <h3 className="text-foreground text-4xl font-semibold tracking-tight">Leave a trace.</h3>
        </div>
      </CellWake>
    </div>
  )
}
