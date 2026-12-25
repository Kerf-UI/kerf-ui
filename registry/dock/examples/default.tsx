import type { ReactNode } from 'react'
import { Dock } from '../dock'
import { DockIcon } from '../dock-icon'

const icons: { label: string; paths: ReactNode }[] = [
  { label: 'Home', paths: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /> },
  {
    label: 'Search',
    paths: (
      <>
        <circle cx="11" cy="11" r="6" />
        <path d="m20 20-4.5-4.5" />
      </>
    ),
  },
  {
    label: 'Messages',
    paths: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
  },
  {
    label: 'Calendar',
    paths: (
      <>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M4 10h16M9 3v4M15 3v4" />
      </>
    ),
  },
  {
    label: 'Settings',
    paths: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </>
    ),
  },
]

export default function DockDefault() {
  return (
    <div className="flex h-40 w-full items-center justify-center">
      <Dock aria-label="Applications">
        {icons.map(({ label, paths }) => (
          <DockIcon key={label} label={label}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {paths}
            </svg>
          </DockIcon>
        ))}
      </Dock>
    </div>
  )
}
