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

export default function Link() {
  return (
    <ToolbarDynamic
      label="Text formatting"
      width={360}
      backLabel="Back to formatting"
      panel={
        <>
          <input
            type="url"
            aria-label="Link address"
            placeholder="https://kerfui.com"
            className={toolbarClasses.input}
          />
          <button
            type="button"
            data-toolbar-close=""
            className="bg-primary text-primary-foreground focus-visible:ring-ring h-9 shrink-0 cursor-pointer rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-2"
          >
            Add
          </button>
        </>
      }
    >
      <button type="button" className={toolbarClasses.button} aria-label="Bold">
        <svg {...icon}>
          <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />
        </svg>
      </button>
      <button type="button" className={toolbarClasses.button} aria-label="Italic">
        <svg {...icon}>
          <path d="M10 4h8M6 20h8M15 4 9 20" />
        </svg>
      </button>
      <button
        type="button"
        className={toolbarClasses.button}
        aria-label="Add a link"
        data-toolbar-open=""
      >
        <svg {...icon}>
          <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
        </svg>
      </button>
    </ToolbarDynamic>
  )
}
