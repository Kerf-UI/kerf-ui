import { useState } from 'react'
import { TransitionPanel } from '../transition-panel'

const tabs = ['Overview', 'Activity', 'Billing']

export default function FadeBlur() {
  const [index, setIndex] = useState(0)

  return (
    <div className="w-80 max-w-full">
      <div
        role="group"
        aria-label="Section"
        className="mb-3 flex gap-1 rounded-[99px] bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] p-1"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="text-muted-foreground aria-pressed:text-foreground aria-pressed:bg-card flex-1 cursor-pointer rounded-[99px] px-3 py-2 text-sm font-medium tracking-[-0.01em] transition-[color,background-color,box-shadow,transform] duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] active:scale-[.94] active:duration-[90ms] aria-pressed:shadow-[0_1px_2px_rgba(0,0,0,.14)]"
          >
            {tab}
          </button>
        ))}
      </div>
      <TransitionPanel
        activeIndex={index}
        preset="fade-blur"
        className="border-border bg-card text-card-foreground rounded-[20px] border text-[15px]"
      >
        <div className="p-4">
          <p className="font-medium">Welcome back</p>
          <p className="text-muted-foreground mt-1">Everything is running smoothly.</p>
        </div>
        <div className="space-y-2 p-4">
          <p className="font-medium">Recent activity</p>
          <p className="text-muted-foreground">Build #482 shipped to production.</p>
          <p className="text-muted-foreground">Two components were added to the registry.</p>
          <p className="text-muted-foreground">Docs were rebuilt in 11 seconds.</p>
        </div>
        <div className="space-y-1 p-4">
          <p className="font-medium">Team plan</p>
          <p className="text-muted-foreground">Next invoice on the 1st of the month.</p>
        </div>
      </TransitionPanel>
    </div>
  )
}
