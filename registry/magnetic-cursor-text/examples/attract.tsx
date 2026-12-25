import { MagneticCursorText } from '../magnetic-cursor-text'

export default function MagneticCursorTextAttract() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
      <div className="w-full">
        <MagneticCursorText text="Pull me closer" />
        <p className="text-muted-foreground mt-4 font-mono text-xs">
          Move the pointer across the letters.
        </p>
      </div>
    </div>
  )
}
