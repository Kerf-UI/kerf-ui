import { useState } from 'react'
import { SlidingNumber } from '../sliding-number'

export default function SlidingNumberCounter() {
  const [count, setCount] = useState(128)

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <div className="flex items-center gap-6">
        <button
          type="button"
          aria-label="Decrease"
          className="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring flex size-10 items-center justify-center rounded-md border text-xl leading-none transition-colors outline-none focus-visible:ring-2"
          onClick={() => setCount((n) => n - 1)}
        >
          −
        </button>
        <SlidingNumber
          value={count}
          className="text-foreground min-w-[3ch] justify-center text-6xl font-semibold"
        />
        <button
          type="button"
          aria-label="Increase"
          className="border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring flex size-10 items-center justify-center rounded-md border text-xl leading-none transition-colors outline-none focus-visible:ring-2"
          onClick={() => setCount((n) => n + 1)}
        >
          +
        </button>
      </div>
    </div>
  )
}
