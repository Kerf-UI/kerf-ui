import { MagicCard } from '../magic-card'

export default function MagicCardOrb() {
  return (
    <MagicCard mode="orb" className="w-full max-w-sm">
      <div className="p-5">
        <p className="text-primary text-xs font-medium">Registry</p>
        <h3 className="text-card-foreground mt-1 text-lg font-semibold tracking-tight">
          Own the code you install
        </h3>
        <p className="text-muted-foreground mt-2 text-sm">
          Every component is copied into your project, in React or Svelte. Edit it like your own.
        </p>
        <pre className="border-border bg-background text-foreground mt-4 overflow-x-auto rounded-md border px-3 py-2 font-mono text-xs">
          <code>npx @kerfui/cli@latest add magic-card</code>
        </pre>
        <div className="text-muted-foreground mt-4 flex items-center gap-4 text-xs">
          <span>React 19</span>
          <span>Svelte 5</span>
          <span>Tailwind 4</span>
        </div>
      </div>
    </MagicCard>
  )
}
