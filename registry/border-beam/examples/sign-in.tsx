import { BorderBeam } from '../border-beam'

export default function BorderBeamSignIn() {
  return (
    <div className="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border">
      <BorderBeam size={120} duration={8} />
      <div className="border-border border-b p-5">
        <h3 className="text-base font-semibold">Sign in to Kerf</h3>
        <p className="text-muted-foreground mt-1 text-sm">Pick up where you left off.</p>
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
        <label className="grid gap-1.5 text-sm font-medium">
          Password
          <input
            type="password"
            className="border-input bg-background focus-visible:outline-ring h-9 rounded-md border px-3 text-sm font-normal outline-offset-2 focus-visible:outline-2"
          />
        </label>
        <div className="flex items-center justify-between gap-2">
          <a
            href="#sign-up"
            className="text-muted-foreground hover:text-foreground text-sm underline-offset-4 hover:underline"
          >
            Create account
          </a>
          <button
            type="submit"
            className="bg-primary text-primary-foreground focus-visible:outline-ring h-9 rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
          >
            Sign in
          </button>
        </div>
      </form>
    </div>
  )
}
