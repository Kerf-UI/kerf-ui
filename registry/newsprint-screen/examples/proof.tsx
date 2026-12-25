import { useId, useState } from 'react'
import type { ShaderHandle } from '../../shader/shader'
import { NewsprintScreen } from '../newsprint-screen'

const PRESETS = [
  { label: 'Fine', pitch: 2.2 },
  { label: 'Press', pitch: 4 },
  { label: 'Poster', pitch: 7 },
]

export default function NewsprintScreenProof() {
  const id = useId()
  const [pitch, setPitch] = useState(4)
  const [handle, setHandle] = useState<ShaderHandle | null>(null)

  const save = () => {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'newsprint-screen.png'
    link.href = url
    link.click()
  }

  return (
    <section className="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-2xl font-bold tracking-tight">Newsprint Screen</h3>
        <span className="text-muted-foreground font-mono text-xs">C + K</span>
      </header>
      <NewsprintScreen
        src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=1600&auto=format&fit=crop"
        alt="A sunlit valley printed as halftone dots"
        pitch={pitch}
        onLoad={setHandle}
        className="aspect-square w-full rounded-md"
      />
      <label htmlFor={id} className="mt-4 flex items-center justify-between text-sm">
        Dot pitch
        <output htmlFor={id} className="font-mono">
          {pitch.toFixed(1)} px
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={2}
        max={9}
        step={0.1}
        value={pitch}
        onChange={(event) => setPitch(event.target.valueAsNumber)}
        className="accent-primary mt-1 block h-10 w-full"
      />
      <div className="mt-2 flex gap-1">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            aria-pressed={pitch === preset.pitch}
            onClick={() => setPitch(preset.pitch)}
            className="border-border aria-pressed:bg-primary aria-pressed:text-primary-foreground min-h-11 flex-1 rounded-md border text-sm"
          >
            {preset.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!handle}
        onClick={save}
        className="bg-primary text-primary-foreground mt-2 min-h-11 w-full rounded-md text-sm font-semibold disabled:opacity-50"
      >
        Save proof ↓ PNG
      </button>
    </section>
  )
}
