import { BorderBeam } from '../border-beam'

export default function BorderBeamReverse() {
  return (
    <div className="bg-card text-card-foreground border-border relative w-full max-w-sm overflow-hidden rounded-lg border p-5">
      <BorderBeam
        size={200}
        duration={4}
        reverse
        colorFrom="transparent"
        colorTo="var(--highlight)"
      />
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold">Storage</h3>
        <span className="text-muted-foreground text-sm">9.2 of 10 GB</span>
      </div>
      <div
        className="bg-secondary mt-3 h-1.5 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-label="Storage used"
        aria-valuenow={92}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="bg-highlight h-full w-[92%] rounded-full"></div>
      </div>
      <p className="text-muted-foreground mt-3 text-sm">
        You will hit your limit within the week. Upgrade to keep uploading.
      </p>
      <button
        type="button"
        className="bg-primary text-primary-foreground focus-visible:outline-ring mt-4 h-9 w-full rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
      >
        Add 50 GB
      </button>
    </div>
  )
}
