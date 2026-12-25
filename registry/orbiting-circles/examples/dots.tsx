import { OrbitingCircles } from '../orbiting-circles'

const tones = [
  'bg-primary',
  'bg-highlight',
  'bg-foreground/60',
  'bg-primary/50',
  'bg-highlight/50',
  'bg-foreground/30',
]

export default function OrbitingCirclesDots() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden">
      <span className="text-foreground text-2xl font-semibold tracking-tight">Kerf</span>
      <OrbitingCircles path={false} radius={120} iconSize={14} duration={18}>
        {tones.map((tone) => (
          <span key={tone} className={`${tone} size-full rounded-full`} />
        ))}
      </OrbitingCircles>
      <OrbitingCircles radius={170} iconSize={10} duration={30} reverse>
        {tones.slice(0, 4).map((tone) => (
          <span key={tone} className={`${tone} size-full rounded-full`} />
        ))}
      </OrbitingCircles>
    </div>
  )
}
