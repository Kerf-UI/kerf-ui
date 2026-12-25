import { ClickBurst } from '../click-burst'

export default function ClickBurstDefault() {
  return (
    <ClickBurst className="border-border bg-card grid h-56 place-items-center rounded-lg border">
      <p className="text-muted-foreground text-sm">Click anywhere in this card.</p>
    </ClickBurst>
  )
}
