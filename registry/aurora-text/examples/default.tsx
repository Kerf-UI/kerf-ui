import { AuroraText } from '../aurora-text'

export default function AuroraTextDefault() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <h1 className="text-foreground text-center text-4xl font-bold tracking-tighter md:text-6xl">
        Interfaces that feel <AuroraText>alive</AuroraText>
      </h1>
    </div>
  )
}
