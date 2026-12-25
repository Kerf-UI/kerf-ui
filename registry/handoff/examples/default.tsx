import { useEffect, useState } from 'react'
import { Handoff, type HandoffStatus } from '../handoff'

const steps: HandoffStatus[] = ['queued', 'active', 'returned']

export default function Default() {
  const [step, setStep] = useState(0)
  const status = steps[step]!

  // Stands in for the other agent: it picks the work up, then brings it back.
  useEffect(() => {
    if (step === steps.length - 1) return
    const timer = setTimeout(() => setStep(step + 1), step ? 3200 : 1400)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <Handoff
        from="Planner"
        to="Researcher"
        task="Find three oak suppliers that deliver within two weeks, with their price per cubic metre."
        status={status}
        {...(status === 'returned' && {
          result: 'Three found. The closest one delivers in nine days, at 1,240 € per cubic metre.',
        })}
      />
      <button
        type="button"
        disabled={status !== 'returned'}
        onClick={() => setStep(0)}
        className="text-highlight cursor-pointer text-sm font-semibold underline underline-offset-4 disabled:invisible"
      >
        Hand it off again
      </button>
    </div>
  )
}
