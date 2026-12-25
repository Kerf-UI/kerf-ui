import { ToolbarDynamic } from '../toolbar-dynamic'
import { toolbarClasses } from '../toolbar-dynamic.styles'

const icon = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

export default function Search() {
  return (
    <ToolbarDynamic
      label="Notes"
      panel={
        <input
          type="search"
          aria-label="Search notes"
          placeholder="Search notes"
          className={toolbarClasses.input}
        />
      }
    >
      <button type="button" className={toolbarClasses.button} aria-label="Profile">
        <svg {...icon}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
      </button>
      <button
        type="button"
        className={toolbarClasses.button}
        aria-label="Search notes"
        data-toolbar-open=""
      >
        <svg {...icon}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </ToolbarDynamic>
  )
}
