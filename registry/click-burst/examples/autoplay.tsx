import { ClickBurst } from '../click-burst'

export default function ClickBurstAutoplay() {
  return (
    <ClickBurst
      autoplay
      className="border-border bg-card grid h-56 place-items-center rounded-lg border"
    >
      <p className="text-muted-foreground text-sm">It plays by itself until you click.</p>
    </ClickBurst>
  )
}
