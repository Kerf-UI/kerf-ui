import { Meteors } from '../meteors'

export default function MeteorsAccent() {
  return (
    <div className="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <Meteors className="text-primary" number={24} angle={60} minDuration={3} maxDuration={7} />
      <span className="from-foreground to-foreground/10 pointer-events-none bg-linear-to-b bg-clip-text text-center text-7xl leading-tight font-semibold whitespace-pre-wrap text-transparent">
        Shooting stars
      </span>
    </div>
  )
}
