import { MeshGradient } from '../mesh-gradient'

export default function MeshGradientPalette() {
  return (
    <MeshGradient
      className="h-72 w-full rounded-lg border md:h-[500px]"
      colors={['#1d1a2f', '#4b3f72', '#ff8f5a', '#f6e7cb']}
      warp={1.6}
      grain={0.1}
    />
  )
}
