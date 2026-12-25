import { Highlighter } from '../highlighter'

const actions = [
  'highlight',
  'underline',
  'box',
  'circle',
  'strike-through',
  'crossed-off',
] as const

export default function HighlighterActions() {
  return (
    <div className="bg-background flex min-h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-8 py-10">
      <ul className="text-foreground grid grid-cols-2 gap-x-14 gap-y-9 text-xl font-medium sm:grid-cols-3">
        {actions.map((action) => (
          <li key={action} className="text-center">
            <Highlighter action={action} padding={action === 'circle' ? 6 : 3}>
              {action}
            </Highlighter>
          </li>
        ))}
      </ul>
    </div>
  )
}
