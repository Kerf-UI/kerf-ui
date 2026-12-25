import { MagneticCursorText } from '../magnetic-cursor-text'

export default function MagneticCursorTextRepel() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
      <div className="w-full">
        <MagneticCursorText text="Keep your distance" mode="repel" />
        <p className="text-muted-foreground mt-4 font-mono text-xs">Move closer, they back away.</p>
      </div>
    </div>
  )
}
