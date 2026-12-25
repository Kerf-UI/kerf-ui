import { HyperText } from '../hyper-text'

export default function HyperTextCharacters() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <HyperText characterSet="01" duration={1400} className="text-primary text-3xl md:text-5xl">
        Access granted
      </HyperText>
    </div>
  )
}
