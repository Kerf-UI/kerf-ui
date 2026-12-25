import { SmoothCursor } from '../smooth-cursor'

export default function SmoothCursorCustom() {
  return (
    <div className="bg-background relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <p className="text-muted-foreground text-center text-sm">
        A softer spring and a round cursor of your own
      </p>
      <SmoothCursor springConfig={{ damping: 22, stiffness: 120 }}>
        <div className="border-primary bg-primary/20 size-8 rounded-full border-2" />
      </SmoothCursor>
    </div>
  )
}
