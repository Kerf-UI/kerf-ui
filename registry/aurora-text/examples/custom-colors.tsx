import { AuroraText } from '../aurora-text'

export default function AuroraTextCustomColors() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <h1 className="text-foreground text-center text-4xl font-bold tracking-tighter md:text-6xl">
        Ship{' '}
        <AuroraText
          speed={2}
          colors={[
            'var(--highlight)',
            'color-mix(in oklab, var(--highlight) 50%, var(--foreground))',
            'var(--primary)',
            'var(--highlight)',
          ]}
        >
          faster
        </AuroraText>
      </h1>
    </div>
  )
}
