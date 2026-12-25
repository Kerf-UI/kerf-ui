import { AnimatedCircularProgressBar } from '../animated-circular-progress-bar'

export default function Colors() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <AnimatedCircularProgressBar value={72} className="size-32 text-2xl" aria-label="Storage" />
      <AnimatedCircularProgressBar
        value={45}
        color="var(--highlight)"
        className="size-32 text-2xl"
        aria-label="Bandwidth"
      />
      <AnimatedCircularProgressBar
        value={91}
        color="var(--destructive)"
        className="size-32 text-2xl"
        aria-label="Memory"
      />
    </div>
  )
}
