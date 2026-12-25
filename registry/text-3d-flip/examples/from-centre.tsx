import { Text3DFlip } from '../text-3d-flip'

export default function Text3DFlipFromCentre() {
  return (
    <Text3DFlip
      className="text-primary text-4xl font-semibold tracking-tight sm:text-6xl"
      rotateDirection="right"
      staggerFrom="center"
      staggerDuration={0.06}
      text="Hover to turn"
    />
  )
}
