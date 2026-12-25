import { ShineBorder } from '../shine-border'

export default function ShineBorderDefault() {
  return (
    <div className="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border">
      <ShineBorder />
      <div className="border-border border-b p-5">
        <h3 className="text-base font-semibold">Sign in to Kerf</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          We will email you a link. No password needed.
        </p>
      </div>
      <form className="grid gap-4 p-5">
        <label className="grid gap-1.5 text-sm font-medium">
          Work email
          <input
            type="email"
            placeholder="you@company.com"
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
          />
        </label>
        <button
          type="submit"
          className="bg-primary text-primary-foreground focus-visible:outline-ring h-9 rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
        >
          Send sign-in link
        </button>
      </form>
    </div>
  )
}
