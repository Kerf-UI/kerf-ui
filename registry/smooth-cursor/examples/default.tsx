import { SmoothCursor } from '../smooth-cursor'

export default function SmoothCursorDefault() {
  return (
    <div className="bg-background relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <p className="text-muted-foreground text-center text-sm">
        <span className="hidden md:inline">Move your mouse around</span>
        <span className="md:hidden">The smooth cursor is off on touch screens</span>
      </p>
      <SmoothCursor />
    </div>
  )
}
