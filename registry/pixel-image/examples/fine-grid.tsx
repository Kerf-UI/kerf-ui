'use client'
import { useState } from 'react'
import { PixelImage } from '../pixel-image'

export default function PixelImageFineGrid() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex flex-col items-center gap-4">
      <PixelImage
        key={run}
        src="/examples/pixel-image/dusk.svg"
        alt="A low sun setting over a violet sea"
        grid="12x12"
        grayscaleAnimation={false}
        pixelFadeInDuration={600}
        maxAnimationDelay={1400}
        className="w-64"
      />
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="border-border bg-secondary text-secondary-foreground hover:bg-accent focus-visible:ring-ring rounded-md border px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        Replay
      </button>
    </div>
  )
}
