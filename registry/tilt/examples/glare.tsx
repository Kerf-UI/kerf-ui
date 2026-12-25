import { Tilt } from '../tilt'

export default function TiltGlare() {
  return (
    <Tilt glare rotation={9} className="w-60 rounded-xl">
      <div className="border-border from-primary/25 via-card to-highlight/25 flex aspect-[4/3] flex-col justify-between rounded-[inherit] border bg-gradient-to-br p-4">
        <img src="/kerf-mark-black.svg" alt="" className="size-8 dark:hidden" />
        <img src="/kerf-mark-white.svg" alt="" className="hidden size-8 dark:block" />
        <div>
          <p className="text-foreground text-base font-semibold">Kerf Pro</p>
          <p className="text-muted-foreground text-xs">Hover to lean the card toward you.</p>
        </div>
      </div>
    </Tilt>
  )
}
