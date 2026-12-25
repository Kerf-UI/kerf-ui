import { GlareHover } from '../glare-hover'

export default function GlareHoverAlerts() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <GlareHover
        role="status"
        className="bg-card text-card-foreground border-border rounded-lg border"
        duration={550}
        opacity={0.18}
      >
        <div className="flex gap-3 p-4">
          <svg
            className="mt-0.5 size-4 shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M8 7.25v3.5M8 5.25v.01"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <p className="text-sm font-medium">Action required</p>
            <p className="text-muted-foreground mt-0.5 text-sm">
              Your trial ends in 3 days. Pick a plan to keep access.
            </p>
          </div>
        </div>
      </GlareHover>
      <GlareHover
        role="alert"
        color="var(--destructive)"
        className="bg-card border-destructive/50 text-destructive rounded-lg border"
        duration={550}
        opacity={0.3}
      >
        <div className="flex gap-3 p-4">
          <svg
            className="mt-0.5 size-4 shrink-0"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 2 14.5 13.5h-13L8 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M8 6.5v3M8 11.5v.01"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <p className="text-sm font-medium">Payment declined</p>
            <p className="mt-0.5 text-sm opacity-80">Check your card details and try again.</p>
          </div>
        </div>
      </GlareHover>
      <GlareHover
        role="status"
        color="var(--primary)"
        className="bg-card border-primary/40 text-primary rounded-lg border"
        duration={550}
        opacity={0.3}
      >
        <div className="flex gap-3 p-4">
          <svg className="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8.5 6.5 12 13 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <p className="text-sm font-medium">Subscription confirmed</p>
            <p className="mt-0.5 text-sm opacity-80">You have full access until 5 April 2027.</p>
          </div>
        </div>
      </GlareHover>
    </div>
  )
}
