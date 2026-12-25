import { useState } from 'react'
import { SawCut } from '../saw-cut'

function Counter({ unit }: { unit: string }) {
  const [count, setCount] = useState(3)
  return (
    <div className="bg-background text-foreground flex size-full flex-col items-center justify-center gap-5">
      <p className="text-5xl font-semibold tabular-nums">
        {count} {unit}
      </p>
      <button
        type="button"
        onClick={() => setCount(count + 1)}
        className="bg-primary text-primary-foreground cursor-pointer rounded-md px-5 py-2.5 text-sm font-medium"
      >
        Add one
      </button>
    </div>
  )
}

/** Two separate counters: with `mirror`, a press on one side also lands on the other. */
export default function Mirror() {
  return (
    <SawCut
      mirror
      className="h-72 w-full max-w-2xl rounded-md"
      before={
        <div data-theme="kerf" data-mode="light" className="size-full">
          <Counter unit="cups" />
        </div>
      }
      after={
        <div data-theme="kerf" data-mode="dark" className="size-full">
          <Counter unit="cups" />
        </div>
      }
    />
  )
}
