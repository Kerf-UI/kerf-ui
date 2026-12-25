import { useState } from 'react'
import { AnimatedGroup } from '../animated-group'

const features = [
  ['Two frameworks', 'React 19 and Svelte 5, same behaviour.'],
  ['Copy and own', 'The code lands in your project.'],
  ['Themeable', 'Every colour is a token.'],
  ['Accessible', 'Keyboard and screen reader first.'],
  ['Typed', 'Props documented and checked.'],
  ['Light', 'No runtime dependency you did not ask for.'],
]

export default function AnimatedGroupBlurSlide() {
  const [run, setRun] = useState(0)

  return (
    <div className="flex w-full max-w-xl flex-col items-end gap-3">
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2 py-1 text-sm outline-none focus-visible:ring-2"
      >
        Replay
      </button>
      <AnimatedGroup
        key={run}
        when="mount"
        className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3"
      >
        {features.map(([title, text]) => (
          <div
            key={title}
            className="border-border bg-card flex flex-col gap-1 rounded-lg border p-3"
          >
            <h3 className="text-foreground text-sm font-medium">{title}</h3>
            <p className="text-muted-foreground text-xs">{text}</p>
          </div>
        ))}
      </AnimatedGroup>
    </div>
  )
}
