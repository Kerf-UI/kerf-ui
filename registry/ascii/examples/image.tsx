import { Ascii } from '../ascii'

export default function AsciiImage() {
  return (
    <Ascii
      className="h-72 w-full rounded-lg border md:h-[500px]"
      src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
      alt="A mountain lake at dawn"
      cell={10}
      exposure={0.2}
    />
  )
}
