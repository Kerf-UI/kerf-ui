import { AnimatedGroup } from '../animated-group'

const rows = [
  ['Build finished', 'main, 41 seconds ago'],
  ['Dark mode published', 'Registry, 3 minutes ago'],
  ['12 components updated', 'Docs, 1 hour ago'],
  ['New contributor', 'Pull request merged, today'],
]

export default function AnimatedGroupList() {
  return (
    <AnimatedGroup
      as="ul"
      preset="slide"
      direction="left"
      stagger={90}
      when="mount"
      className="border-border bg-card divide-border w-full max-w-sm divide-y rounded-lg border"
    >
      {rows.map(([title, meta]) => (
        <li key={title} className="flex flex-col gap-0.5 px-4 py-3">
          <span className="text-foreground text-sm font-medium">{title}</span>
          <span className="text-muted-foreground text-xs">{meta}</span>
        </li>
      ))}
    </AnimatedGroup>
  )
}
