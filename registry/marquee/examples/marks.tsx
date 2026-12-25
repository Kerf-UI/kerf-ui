import type { ReactNode } from 'react'
import { Marquee } from '../marquee'

// Small marks drawn for Kerf, one per category of the catalogue.
const marks: { label: string; glyph: ReactNode }[] = [
  {
    label: 'Actions',
    glyph: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="m10 9 5 3-5 3z" />
      </>
    ),
  },
  {
    label: 'Forms',
    glyph: (
      <>
        <rect x="4" y="6" width="16" height="12" rx="2" />
        <path d="M8 12h5" />
      </>
    ),
  },
  { label: 'Navigation', glyph: <path d="m5 12 14-6-6 14-2-6z" /> },
  {
    label: 'Overlays',
    glyph: (
      <>
        <rect x="4" y="4" width="11" height="11" rx="2" />
        <rect x="9" y="9" width="11" height="11" rx="2" />
      </>
    ),
  },
  { label: 'Feedback', glyph: <path d="M5 12h3l2-5 4 10 2-5h3" /> },
  {
    label: 'Layout',
    glyph: (
      <>
        <rect x="4" y="4" width="7" height="16" rx="1.5" />
        <rect x="14" y="4" width="6" height="7" rx="1.5" />
        <rect x="14" y="14" width="6" height="6" rx="1.5" />
      </>
    ),
  },
  {
    label: 'Effects',
    glyph: <path d="M12 4v4m0 8v4M4 12h4m8 0h4m-13-6 3 3m4 4 3 3m0-10-3 3m-4 4-3 3" />,
  },
  {
    label: 'Patterns',
    glyph: (
      <>
        <circle cx="7" cy="7" r="1.5" />
        <circle cx="17" cy="7" r="1.5" />
        <circle cx="7" cy="17" r="1.5" />
        <circle cx="17" cy="17" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
      </>
    ),
  },
]

export default function MarqueeMarks() {
  return (
    <div className="w-full">
      <Marquee pauseOnHover fade repeat={3} duration={30} className="[--gap:2.5rem]">
        {marks.map(({ label, glyph }) => (
          <div
            key={label}
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {glyph}
            </svg>
            <span className="text-lg font-semibold tracking-tight">{label}</span>
          </div>
        ))}
      </Marquee>
    </div>
  )
}
