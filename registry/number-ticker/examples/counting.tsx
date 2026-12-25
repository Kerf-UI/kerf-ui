import { NumberTicker } from '../number-ticker'

export default function NumberTickerCounting() {
  return (
    <div className="bg-background flex h-[280px] w-full items-center justify-center gap-12 overflow-hidden rounded-lg border px-6 sm:gap-20">
      <div className="flex flex-col items-center gap-2">
        <NumberTicker
          value={100}
          startValue={80}
          className="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
        />
        <p className="text-muted-foreground text-sm">From 80 up to 100</p>
      </div>
      <div className="flex flex-col items-center gap-2">
        <NumberTicker
          value={100}
          startValue={80}
          direction="down"
          delay={0.3}
          className="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
        />
        <p className="text-muted-foreground text-sm">From 100 down to 80</p>
      </div>
    </div>
  )
}
