import { NumberTicker } from '../number-ticker'

export default function NumberTickerDefault() {
  return (
    <div className="bg-background flex h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <NumberTicker
        value={12480}
        className="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
      />
    </div>
  )
}
