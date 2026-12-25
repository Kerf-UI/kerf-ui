import { Dither } from '../dither'

export default function DitherImage() {
  return (
    <div className="bg-background relative h-72 w-full overflow-hidden rounded-lg border md:h-[500px]">
      <Dither
        src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
        colors={['var(--background)', 'var(--primary)', 'var(--foreground)']}
        dotSize={2}
        intensity={0.8}
      />
    </div>
  )
}
