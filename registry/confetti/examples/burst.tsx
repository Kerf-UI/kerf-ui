import { ConfettiButton } from '../confetti'

export default function Burst() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ConfettiButton>Celebrate</ConfettiButton>
      <ConfettiButton preset="random">Random direction</ConfettiButton>
    </div>
  )
}
