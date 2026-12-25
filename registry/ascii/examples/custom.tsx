import { Ascii } from '../ascii'

export default function AsciiCustom() {
  return (
    <Ascii
      className="h-72 w-full rounded-lg border md:h-[500px]"
      src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1600&auto=format&fit=crop"
      alt="A mountain ridge"
      cell={14}
      ramp=" ·•●"
      ink="#ffb23e"
      paper="#06070b"
    />
  )
}
