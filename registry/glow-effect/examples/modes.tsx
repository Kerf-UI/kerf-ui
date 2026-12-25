'use client'
import { useState } from 'react'
import { GlowEffect } from '../glow-effect'
import type { GlowMode } from '../glow-effect.styles'

const modes: GlowMode[] = ['rotate', 'pulse', 'breathe', 'color-shift', 'flow-horizontal', 'static']

export default function GlowEffectModes() {
  const [mode, setMode] = useState<GlowMode>('rotate')

  return (
    <div className="w-full max-w-xs">
      <div className="relative">
        <GlowEffect mode={mode} blur="strong" scale={1.02} duration={5} className="opacity-80" />
        <div className="border-border bg-card relative flex h-32 items-center justify-center rounded-xl border">
          <p className="text-foreground font-mono text-sm">{mode}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-1.5">
        {modes.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            onClick={() => setMode(m)}
            className="border-border text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary focus-visible:ring-ring rounded-md border px-2 py-1 font-mono text-xs outline-none focus-visible:ring-2"
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}
