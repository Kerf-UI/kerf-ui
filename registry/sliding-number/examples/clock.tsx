import { useEffect, useState } from 'react'
import { SlidingNumber } from '../sliding-number'

export default function SlidingNumberClock() {
  const [now, setNow] = useState<Date | null>(null)

  // why: the clock starts at zero on the server and on the first client render, so they match.
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <div className="text-foreground flex items-baseline text-6xl font-semibold">
        <SlidingNumber value={now?.getHours() ?? 0} minDigits={2} />
        <span className="text-muted-foreground px-1">:</span>
        <SlidingNumber value={now?.getMinutes() ?? 0} minDigits={2} />
        <span className="text-muted-foreground px-1">:</span>
        <SlidingNumber value={now?.getSeconds() ?? 0} minDigits={2} />
      </div>
    </div>
  )
}
