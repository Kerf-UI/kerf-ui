import { Floating3DParticles } from '../floating-3d-particles'

export default function Floating3DParticlesDense() {
  return (
    <div className="bg-background relative h-[500px] w-full overflow-hidden rounded-lg border">
      <Floating3DParticles color="var(--primary)" depth={0.8} opacity={0.55} quantity={1000} />
    </div>
  )
}
