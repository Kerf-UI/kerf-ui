import { useId } from 'react'
import { Backlight } from '../backlight'

const tiles = [
  { label: 'Primary', from: 'var(--primary)', to: 'var(--destructive)' },
  { label: 'Highlight', from: 'var(--highlight)', to: 'var(--ring)' },
  { label: 'Mixed', from: 'var(--primary)', to: 'var(--highlight)' },
]

export default function BacklightSvg() {
  // One id per instance: a duplicate id elsewhere on the page would win.
  const id = `backlight-${useId().replace(/[^\w-]/g, '')}`
  return (
    <Backlight blur={10} saturation={4}>
      <div className="flex gap-10">
        {tiles.map((tile) => (
          <svg
            key={tile.label}
            className="size-16"
            viewBox="0 0 64 64"
            role="img"
            aria-label={tile.label}
          >
            <defs>
              <linearGradient id={`${id}-${tile.label}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" style={{ stopColor: tile.from }} />
                <stop offset="1" style={{ stopColor: tile.to }} />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="18" fill={`url(#${id}-${tile.label})`} />
            <path
              d="M20 40 32 18l12 22H20Z"
              className="stroke-background fill-none"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </div>
    </Backlight>
  )
}
