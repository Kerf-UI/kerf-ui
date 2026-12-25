import { MagicCard } from '../magic-card'

export default function MagicCardSpotlight() {
  return (
    <MagicCard className="w-full max-w-sm">
      <div className="border-border border-b p-5">
        <h3 className="text-card-foreground text-base font-semibold">Sign in to Kerf</h3>
        <p className="text-muted-foreground mt-1 text-sm">Move your pointer over the card.</p>
      </div>
      <form className="grid gap-4 p-5">
        <label className="text-card-foreground grid gap-1.5 text-sm font-medium">
          Work email
          <input
            type="email"
            placeholder="you@company.com"
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
          />
        </label>
        <label className="text-card-foreground grid gap-1.5 text-sm font-medium">
          Password
          <input
            type="password"
            className="border-input bg-background focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
          />
        </label>
        <button
          type="submit"
          className="bg-primary text-primary-foreground focus-visible:outline-ring h-9 rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
        >
          Sign in
        </button>
      </form>
    </MagicCard>
  )
}
