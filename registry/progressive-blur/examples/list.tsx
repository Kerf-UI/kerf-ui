import { ProgressiveBlur } from '../progressive-blur'

const notes = [
  ['2.4', 'Lens follows the keyboard as well as the pointer.'],
  ['2.3', 'Backlight takes a glow amount, so light themes stay calm.'],
  ['2.2', 'Dialogs share one focus trap and one close button.'],
  ['2.1', 'Every pattern now fades with a plain CSS mask.'],
  ['2.0', 'Svelte 5 and React 19 ship side by side.'],
  ['1.9', 'Light and dark move to the new colour tokens.'],
  ['1.8', 'Registry items install with one command.'],
]

export default function ProgressiveBlurList() {
  return (
    <div className="border-border bg-card relative h-72 w-full max-w-sm overflow-hidden rounded-xl border">
      <ul className="h-full space-y-3 overflow-y-auto p-4 pb-20">
        {notes.map(([version, note]) => (
          <li key={version} className="border-border bg-background rounded-lg border p-3">
            <p className="text-primary font-mono text-xs">v{version}</p>
            <p className="text-foreground text-sm">{note}</p>
          </li>
        ))}
      </ul>
      <ProgressiveBlur position="bottom" height="40%" />
    </div>
  )
}
