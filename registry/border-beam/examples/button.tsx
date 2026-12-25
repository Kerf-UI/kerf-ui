import { BorderBeam } from '../border-beam'

export default function BorderBeamButton() {
  return (
    <button
      type="button"
      className="bg-card text-card-foreground border-border hover:bg-accent focus-visible:outline-ring relative inline-flex h-11 items-center justify-center overflow-hidden rounded-md border px-6 text-sm font-medium outline-offset-2 transition-colors focus-visible:outline-2"
    >
      Upgrade to Pro
      <BorderBeam
        size={40}
        initialOffset={20}
        duration={5}
        colorFrom="transparent"
        colorTo="var(--primary)"
        radius="calc(var(--radius) - 2px)"
      />
    </button>
  )
}
