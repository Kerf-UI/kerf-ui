import { useEffect, useState } from 'react'
import { TextMorph } from '../text-morph'

const STEPS = ['Queued', 'Building', 'Testing', 'Deploying', 'Live']

export default function TextMorphStatus() {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1800)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextMorph as="span" className="text-foreground text-5xl font-semibold tracking-tight">
        {STEPS[step]}
      </TextMorph>
    </div>
  )
}
