import { useId, useState } from 'react'
import type { ShaderHandle } from '../../shader/shader'
import { SunPrint } from '../sun-print'

export default function SunPrintProof() {
  const id = useId()
  const [exposure, setExposure] = useState(53)
  const [handle, setHandle] = useState<ShaderHandle | null>(null)

  const save = () => {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'sun-print.png'
    link.href = url
    link.click()
  }

  return (
    <section className="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-2xl font-semibold tracking-tight italic">Sun Print</h3>
        <span className="text-muted-foreground font-mono text-xs">UV / 01</span>
      </header>
      <SunPrint
        src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
        alt="A mountain lake printed as a blue cyanotype"
        exposure={exposure}
        onLoad={setHandle}
        className="aspect-square w-full rounded-md"
      />
      <label htmlFor={id} className="mt-4 flex items-center justify-between text-sm">
        Exposure
        <output htmlFor={id} className="font-mono">
          {exposure}%
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={exposure}
        onChange={(event) => setExposure(event.target.valueAsNumber)}
        className="accent-primary mt-1 block h-10 w-full"
      />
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
