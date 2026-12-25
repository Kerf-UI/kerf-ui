import { CellWake } from '../cell-wake'

export default function Kerf() {
  return (
    <div className="bg-card h-72 w-full overflow-hidden rounded-lg border">
      <CellWake mode="kerf" cell={26} />
    </div>
  )
}
