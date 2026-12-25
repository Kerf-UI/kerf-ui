import { KineticText } from '../kinetic-text'

export default function KineticTextDefault() {
  return (
    <div className="bg-background flex h-[360px] w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <KineticText
        text="Nostalgia"
        className="text-foreground font-sans text-[clamp(3.5rem,12vw,7rem)] tracking-tighter"
      />
    </div>
  )
}
