import { BorderBeam } from '../border-beam'

export default function BorderBeamTwoBeams() {
  return (
    <div className="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border p-5">
      <BorderBeam size={260} duration={6} colorFrom="transparent" colorTo="var(--primary)" />
      <BorderBeam
        size={260}
        duration={6}
        delay={3}
        borderWidth={2}
        colorFrom="transparent"
        colorTo="var(--highlight)"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Deploying to production</h3>
          <p className="text-muted-foreground mt-1 font-mono text-xs">main · 3f9a2c1</p>
        </div>
        <span className="text-primary text-sm font-medium">68%</span>
      </div>
      <div
        className="bg-secondary mt-4 h-1.5 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-label="Deploy progress"
        aria-valuenow={68}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="bg-primary h-full w-[68%] rounded-full"></div>
      </div>
      <ul className="text-muted-foreground mt-4 grid gap-1.5 text-sm">
        <li className="flex items-center gap-2">
          <svg className="text-primary size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8.5 6.5 12 13 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Build
        </li>
        <li className="flex items-center gap-2">
          <svg className="text-primary size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8.5 6.5 12 13 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Tests
        </li>
        <li className="text-foreground flex items-center gap-2">
          <svg className="text-highlight size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="3" fill="currentColor" />
          </svg>
          Publish to the edge
        </li>
      </ul>
    </div>
  )
}
