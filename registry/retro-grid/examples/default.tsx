import { RetroGrid } from '../retro-grid'

export default function RetroGridDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <span className="text-foreground pointer-events-none z-10 text-center text-7xl leading-none font-bold tracking-tighter">
        Retro Grid
      </span>
      <RetroGrid />
    </div>
  )
}
