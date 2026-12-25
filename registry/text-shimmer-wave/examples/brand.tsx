import { TextShimmerWave } from '../text-shimmer-wave'

export default function TextShimmerWaveBrand() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextShimmerWave className="text-4xl font-semibold tracking-tight [--kerf-tsw-base:var(--foreground)] [--kerf-tsw-peak:var(--primary)] md:text-5xl">
        Built for the way you work
      </TextShimmerWave>
    </div>
  )
}
