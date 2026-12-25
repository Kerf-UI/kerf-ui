import type { ReactNode } from 'react'
import { Dock } from '../dock'
import { DockIcon } from '../dock-icon'

const apps: { label: string; paths: ReactNode }[] = [
  { label: 'Home', paths: <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /> },
  { label: 'Write', paths: <path d="M4 20h4L19 9l-4-4L4 16z" /> },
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
]
const tools: { label: string; paths: ReactNode }[] = [
  { label: 'Notifications', paths: <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" /> },
  { label: 'Theme', paths: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /> },
]

function Icon({ paths }: { paths: ReactNode }) {
  return (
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
  )
}

export default function DockGrouped() {
  return (
    <div className="flex h-40 w-full items-end justify-center">
      <Dock direction="bottom" iconMagnification={64} aria-label="Workspace">
        {apps.map(({ label, paths }) => (
          <DockIcon key={label} label={label}>
            <Icon paths={paths} />
          </DockIcon>
        ))}
        <div
          role="separator"
          aria-orientation="vertical"
          className="bg-border mx-1 h-full w-px self-stretch"
        />
        {tools.map(({ label, paths }) => (
          <DockIcon key={label} label={label}>
            <Icon paths={paths} />
          </DockIcon>
        ))}
      </Dock>
    </div>
  )
}
