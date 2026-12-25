import { useState } from 'react'
import { SlidingNumber } from '../sliding-number'

const PRICE = 12

export default function SlidingNumberSlider() {
  const [seats, setSeats] = useState(24)

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-muted-foreground text-sm">
            <SlidingNumber value={seats} className="text-foreground font-medium" /> seats
          </p>
          <p className="text-foreground flex items-baseline text-4xl font-semibold">
            <span className="text-muted-foreground mr-1 text-2xl">$</span>
            <SlidingNumber value={seats * PRICE} groupSeparator="," />
            <span className="text-muted-foreground ml-1 text-sm font-normal">/ month</span>
          </p>
        </div>
        <input
          type="range"
          aria-label="Seats"
          min={1}
          max={500}
          value={seats}
          onChange={(e) => setSeats(Number(e.target.value))}
          className="accent-primary w-full"
        />
      </div>
    </div>
  )
}
