import { ShineBorder } from '../shine-border'

export default function ShineBorderSingleColor() {
  return (
    <div className="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border">
      <ShineBorder shineColor="var(--foreground)" borderWidth={2} duration={12} />
      <div className="p-5">
        <h3 className="text-base font-semibold">Invite your team</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          Teammates get access to every project in this workspace.
        </p>
        <form className="mt-4 flex gap-2">
          <input
            type="email"
            placeholder="name@company.com"
            aria-label="Email address"
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 min-w-0 flex-1 rounded-md border px-3 text-sm outline-offset-2 focus-visible:outline-2"
          />
          <button
            type="submit"
            className="bg-secondary text-secondary-foreground border-border focus-visible:outline-ring h-9 rounded-md border px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
          >
            Invite
          </button>
        </form>
      </div>
    </div>
  )
}
