import { NoiseTexture } from '../noise-texture'

export default function NoiseTextureDefault() {
  return (
    <div className="bg-muted relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <NoiseTexture className="absolute inset-0 mask-[radial-gradient(420px_circle_at_center,white,transparent)]" />
    </div>
  )
}
