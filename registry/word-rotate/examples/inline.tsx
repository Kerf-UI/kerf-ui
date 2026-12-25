import { WordRotate } from '../word-rotate'

export default function WordRotateInline() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <h3 className="text-foreground text-3xl font-semibold tracking-tight md:text-5xl">
        Components for{' '}
        <WordRotate
          words={['React', 'Svelte', 'your next idea']}
          duration={2000}
          className="text-primary"
        />
      </h3>
    </div>
  )
}
