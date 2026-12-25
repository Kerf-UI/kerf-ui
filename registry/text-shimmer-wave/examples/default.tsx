import { TextShimmerWave } from '../text-shimmer-wave'

export default function TextShimmerWaveDefault() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextShimmerWave className="text-4xl font-semibold tracking-tight md:text-5xl">
        Shipping something new
      </TextShimmerWave>
    </div>
  )
}
