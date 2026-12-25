import { SparklesText } from '../sparkles-text'

export default function SparklesTextDefault() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <SparklesText className="text-foreground text-5xl tracking-tighter md:text-7xl">
        Kerf UI
      </SparklesText>
    </div>
  )
}
