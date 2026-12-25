import { useId, useState } from 'react'
import type { ShaderHandle } from '../../shader/shader'
import { FlutedProof } from '../fluted-proof'

export default function FlutedProofCard() {
  const id = useId()
  const [angle, setAngle] = useState(-12)
  const [handle, setHandle] = useState<ShaderHandle | null>(null)

  const save = () => {
    const url = handle?.toDataURL()
    if (!url) return
    const link = document.createElement('a')
    link.download = 'fluted-proof.png'
    link.href = url
    link.click()
  }

  return (
    <section className="bg-card text-card-foreground mx-auto w-full max-w-sm rounded-lg border p-5">
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-2xl font-semibold tracking-tight">Fluted Proof</h3>
        <span className="text-muted-foreground font-mono text-xs">↔ DRAG</span>
      </header>
      <FlutedProof
        src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1600&auto=format&fit=crop"
        alt="Mountain peaks seen through fluted glass"
        angle={angle}
        onAngleChange={setAngle}
        onLoad={setHandle}
        className="aspect-square w-full rounded-full"
      />
      <label htmlFor={id} className="mt-4 flex items-center justify-between text-sm">
        Viewing angle
        <output htmlFor={id} className="font-mono">
          {angle}°
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={-50}
        max={50}
        value={angle}
        onChange={(event) => setAngle(event.target.valueAsNumber)}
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
