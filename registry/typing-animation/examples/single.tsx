import { TypingAnimation } from '../typing-animation'

export default function TypingAnimationSingle() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TypingAnimation className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl">
        Type once, then rest.
      </TypingAnimation>
    </div>
  )
}
