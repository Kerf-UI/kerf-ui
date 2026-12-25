import { Safari } from '../safari'

const features = [
  ['Two frameworks', 'Every component ships for React and Svelte.'],
  ['Light and dark', 'One theme, by day and at night.'],
  ['Yours to edit', 'The code is copied into your project.'],
]

function Page() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-[1cqw] border-b px-[3.5cqw] py-[1.4cqw] text-[1.45cqw]">
        <img src="/kerf-mark-black.svg" alt="" className="size-[2.4cqw] dark:hidden" />
        <img src="/kerf-mark-white.svg" alt="" className="hidden size-[2.4cqw] dark:block" />
        <span className="font-semibold">Kerf UI</span>
        <span className="text-muted-foreground ml-auto flex gap-[2.5cqw]">
          <span>Components</span>
          <span>Themes</span>
          <span>Docs</span>
        </span>
        <span className="bg-primary text-primary-foreground ml-[1.5cqw] rounded-[0.6cqw] px-[1.3cqw] py-[0.6cqw] font-medium">
          Get started
        </span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-[1.6cqw] text-center">
        <h3 className="text-[5cqw] leading-none font-semibold tracking-tight">
          Components you own
        </h3>
        <p className="text-muted-foreground max-w-[48cqw] text-[1.7cqw] leading-snug">
          A UI library for React and Svelte. Copy a component, change it, ship it.
        </p>
        <div className="flex gap-[1cqw] text-[1.5cqw] font-medium">
          <span className="bg-primary text-primary-foreground rounded-[0.6cqw] px-[2cqw] py-[1cqw]">
            Browse components
          </span>
          <span className="rounded-[0.6cqw] border px-[2cqw] py-[1cqw]">Read the docs</span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-[1.6cqw] px-[4cqw] pb-[3.4cqw]">
        {features.map(([title, text]) => (
          <div key={title} className="bg-card rounded-[1cqw] border p-[1.8cqw]">
            <p className="text-[1.6cqw] font-medium">{title}</p>
            <p className="text-muted-foreground mt-[0.5cqw] text-[1.3cqw] leading-snug">{text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function SafariSimple() {
  return (
    <div className="w-full">
      <Safari url="kerfui.com" mode="simple">
        <Page />
      </Safari>
    </div>
  )
}
