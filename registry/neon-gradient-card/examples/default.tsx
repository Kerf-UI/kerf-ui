import { NeonGradientCard } from '../neon-gradient-card'

export default function NeonGradientCardDefault() {
  return (
    <NeonGradientCard className="w-full max-w-sm" contentClassName="p-7">
      <p className="text-muted-foreground text-sm font-medium">New in Kerf UI</p>
      <h3 className="from-foreground to-primary mt-2 bg-linear-to-br bg-clip-text text-4xl leading-tight font-bold tracking-tight text-balance text-transparent">
        Two themes, one install
      </h3>
      <p className="text-muted-foreground mt-3 text-sm">
        Light and dark ship with every component. Switch with one attribute.
      </p>
      <div className="mt-5 flex gap-2">
        <a
          href="#install"
          className="bg-primary text-primary-foreground focus-visible:outline-ring inline-flex h-9 items-center rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
        >
          Get started
        </a>
        <a
          href="#themes"
          className="text-foreground hover:bg-accent focus-visible:outline-ring inline-flex h-9 items-center rounded-md px-4 text-sm font-medium outline-offset-2 focus-visible:outline-2"
        >
          See themes
        </a>
      </div>
    </NeonGradientCard>
  )
}
