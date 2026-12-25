import { Magnetic } from '../magnetic'

const icons = [
  { label: 'Home', d: 'M3 11.5 12 4l9 7.5M5.5 10v9h13v-9' },
  { label: 'Search', d: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5' },
  { label: 'Notifications', d: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Zm4 4h4' },
]

export default function MagneticToolbar() {
  return (
    <div className="border-border bg-secondary flex items-center gap-3 rounded-full border px-5 py-3">
      {icons.map((icon) => (
        <Magnetic key={icon.label} actionArea="parent" range={90} intensity={0.45}>
          <button
            type="button"
            aria-label={icon.label}
            className="border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring focus-visible:ring-offset-background flex size-11 items-center justify-center rounded-full border outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={icon.d} />
            </svg>
          </button>
        </Magnetic>
      ))}
    </div>
  )
}
