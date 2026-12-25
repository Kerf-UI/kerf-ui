import { GlowEffect } from '../glow-effect'

export default function GlowEffectCard() {
  return (
    <div className="relative w-full max-w-xs">
      <GlowEffect mode="breathe" blur={28} scale={1.02} duration={7} className="opacity-70" />
      <div className="border-border bg-card relative rounded-xl border p-5">
        <img src="/kerf-mark-black.svg" alt="" className="size-7 dark:hidden" />
        <img src="/kerf-mark-white.svg" alt="" className="hidden size-7 dark:block" />
        <p className="text-foreground mt-4 text-base font-semibold">Ship the interface</p>
        <p className="text-muted-foreground mt-1 text-sm">
          A soft glow sits behind the card and never takes a click.
        </p>
      </div>
    </div>
  )
}
