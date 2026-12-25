import { ConfettiButton } from '../confetti'

export default function Cannons() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ConfettiButton preset="side-cannons">Side cannons</ConfettiButton>
      <ConfettiButton preset="fireworks">Fireworks</ConfettiButton>
    </div>
  )
}
