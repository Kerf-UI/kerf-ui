import { NumberTicker } from '../number-ticker'

export default function NumberTickerDecimals() {
  return (
    <div className="bg-background flex h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <div className="flex items-baseline">
        <NumberTicker
          value={99.98}
          decimalPlaces={2}
          className="text-foreground font-sans text-7xl font-medium tracking-tighter md:text-8xl"
        />
        <span className="text-muted-foreground font-sans text-4xl font-medium">%</span>
      </div>
    </div>
  )
}
