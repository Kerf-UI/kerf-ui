import { HalftoneNoise } from '../halftone-noise'

export default function HalftoneNoiseCoarse() {
  return (
    <HalftoneNoise
      className="h-72 w-full rounded-lg border md:h-[500px]"
      spacing={18}
      angle={15}
      scale={1.6}
      ink="#ff4d2e"
      paper="#f6efe4"
    />
  )
}
