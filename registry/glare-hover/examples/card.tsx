import { GlareHover } from '../glare-hover'

export default function GlareHoverCard() {
  return (
    <GlareHover
      className="bg-card text-card-foreground border-border w-full max-w-xs rounded-lg border"
      duration={600}
    >
      <div className="p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Pro</h3>
          <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-xs font-medium">
            Popular
          </span>
        </div>
        <p className="text-muted-foreground mt-1 text-sm">For teams that ship every week.</p>
        <p className="mt-4 flex items-baseline gap-1">
          <span className="text-4xl font-semibold tracking-tight">€24</span>
          <span className="text-muted-foreground text-sm">/ seat / month</span>
        </p>
        <ul className="mt-4 grid gap-2.5 text-sm">
          <li className="flex items-center gap-2">
            <svg
              className="text-primary size-4 shrink-0"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 8.5 6.5 12 13 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>{' '}
            Unlimited projects
          </li>
          <li className="flex items-center gap-2">
            <svg
              className="text-primary size-4 shrink-0"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 8.5 6.5 12 13 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>{' '}
            Both themes, every component
          </li>
          <li className="flex items-center gap-2">
            <svg
              className="text-primary size-4 shrink-0"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 8.5 6.5 12 13 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>{' '}
            Priority support
          </li>
          <li className="text-muted-foreground flex items-center gap-2">
            <svg className="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="1.5" fill="currentColor" opacity="0.5" />
            </svg>
            SSO, coming soon
          </li>
        </ul>
        <button
          type="button"
          className="bg-primary text-primary-foreground focus-visible:outline-ring mt-5 h-9 w-full rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
        >
          Get started
        </button>
      </div>
    </GlareHover>
  )
}
