import { SparklesText } from '../sparkles-text'

export default function SparklesTextCustom() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <SparklesText
        count={18}
        colors={['var(--foreground)', 'var(--primary)', 'var(--highlight)']}
        className="text-primary text-5xl tracking-tighter md:text-7xl"
      >
        Make it shine
      </SparklesText>
    </div>
  )
}
