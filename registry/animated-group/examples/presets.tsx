import { useState } from 'react'
import { AnimatedGroup } from '../animated-group'
import { presets, type AnimatedGroupPreset } from '../animated-group.styles'

export default function AnimatedGroupPresets() {
  const [preset, setPreset] = useState<AnimatedGroupPreset>('bounce')

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label="Preset">
        {presets.map((name) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={name === preset}
            onClick={() => setPreset(name)}
            className="border-border text-muted-foreground aria-checked:bg-primary aria-checked:text-primary-foreground focus-visible:ring-ring cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 aria-checked:border-transparent"
          >
            {name}
          </button>
        ))}
      </div>
      <AnimatedGroup key={preset} when="mount" preset={preset} stagger={110} className="flex gap-3">
        {['A', 'B', 'C', 'D'].map((label) => (
          <div
            key={label}
            className="border-border bg-card text-foreground flex size-16 items-center justify-center rounded-lg border text-sm font-medium"
          >
            {label}
          </div>
        ))}
      </AnimatedGroup>
    </div>
  )
}
