import { ImageComparison } from '../image-comparison'

export default function Spring() {
  return (
    <ImageComparison
      spring
      defaultPosition={35}
      className="aspect-[16/10] w-full max-w-md"
      labels={['Unstyled', 'Styled']}
      before={
        <div className="bg-background text-foreground flex size-full flex-col justify-center gap-3 p-8 font-serif">
          <h3 className="text-xl underline">Upgrade your plan</h3>
          <p className="text-muted-foreground text-sm">Unlimited projects and priority support.</p>
          <button
            type="button"
            tabIndex={-1}
            className="border-foreground/50 bg-muted w-fit border-2 px-3 py-1 text-sm"
          >
            Upgrade
          </button>
        </div>
      }
      after={
        <div className="bg-card text-card-foreground flex size-full flex-col justify-center gap-3 p-8">
          <h3 className="text-xl font-semibold">Upgrade your plan</h3>
          <p className="text-muted-foreground text-sm">Unlimited projects and priority support.</p>
          <button
            type="button"
            tabIndex={-1}
            className="bg-primary text-primary-foreground w-fit rounded-md px-4 py-2 text-sm font-medium"
          >
            Upgrade
          </button>
        </div>
      }
    />
  )
}
