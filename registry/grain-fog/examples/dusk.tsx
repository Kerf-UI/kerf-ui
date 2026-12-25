import { GrainFog } from '../grain-fog'

export default function GrainFogDusk() {
  return (
    <GrainFog
      className="h-72 w-full rounded-lg border md:h-[500px]"
      color="#f2a07b"
      background="#140d1f"
      density={0.95}
      grain={0.1}
      speed={1.5}
    />
  )
}
