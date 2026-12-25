import { Meteors } from '../meteors'

export default function MeteorsDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <Meteors number={30} />
      <span className="from-foreground to-foreground/10 pointer-events-none bg-linear-to-b bg-clip-text text-center text-7xl leading-tight font-semibold whitespace-pre-wrap text-transparent">
        Meteors
      </span>
    </div>
  )
}
