import { CellWake } from '../cell-wake'

export default function Outline() {
  return (
    <div className="bg-card h-72 w-full overflow-hidden rounded-lg border">
      <CellWake mode="outline" idle={false} cell={28} fade={1.2} />
    </div>
  )
}
