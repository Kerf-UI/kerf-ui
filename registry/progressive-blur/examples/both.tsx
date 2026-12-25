import { ProgressiveBlur } from '../progressive-blur'

const tiles = ['Paper', 'Night', 'Dusk', 'Ember', 'Tide', 'Moss', 'Ash', 'Salt']

export default function ProgressiveBlurBoth() {
  return (
    <div className="border-border bg-card relative h-72 w-full max-w-sm overflow-hidden rounded-xl border">
      <div className="grid h-full grid-cols-2 gap-3 overflow-y-auto px-4 py-16">
        {tiles.map((name, i) => (
          <div
            key={name}
            className="border-border flex h-28 items-end rounded-lg border p-3"
            style={{
              background: `linear-gradient(${135 + i * 25}deg, color-mix(in oklab, var(${i % 2 ? '--highlight' : '--primary'}) 60%, var(--card)), var(--card))`,
            }}
          >
            <span className="text-foreground text-sm font-medium">{name}</span>
          </div>
        ))}
      </div>
      <ProgressiveBlur position="both" height="22%" blurLevels={[1, 3, 8, 16]} />
    </div>
  )
}
