import { TextShimmerWave } from '../text-shimmer-wave'

export default function TextShimmerWaveLoading() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextShimmerWave
        duration={0.7}
        spread={2.5}
        lift={0.06}
        grow={0.04}
        pause={0.4}
        className="text-xl font-medium"
      >
        Generating your report…
      </TextShimmerWave>
    </div>
  )
}
