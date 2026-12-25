import { GlareHover } from '../glare-hover'

export default function GlareHoverCallToAction() {
  return (
    <GlareHover
      className="bg-card text-card-foreground border-border w-full max-w-lg rounded-lg border text-center"
      duration={700}
    >
      <div className="p-8">
        <p className="text-muted-foreground text-xs font-medium">
          14-day free trial · No card required
        </p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight">Ready to ship faster?</h3>
        <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
          Install a component with one command and keep the code. Light and dark come with it.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <a
            href="#start"
            className="bg-primary text-primary-foreground focus-visible:outline-ring inline-flex h-9 items-center rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
          >
            Start free trial
          </a>
          <a
            href="#demo"
            className="border-border hover:bg-accent focus-visible:outline-ring inline-flex h-9 items-center rounded-md border px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
          >
            View demo
          </a>
        </div>
      </div>
    </GlareHover>
  )
}
