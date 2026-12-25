import { TypingAnimation } from '../typing-animation'

export default function TypingAnimationOnView() {
  return (
    <div className="bg-background h-[260px] w-full overflow-y-auto rounded-lg border">
      <div className="text-muted-foreground flex h-[220px] items-end justify-center pb-6 text-sm">
        Scroll down
      </div>
      <div className="flex h-[200px] items-center justify-center">
        <TypingAnimation className="text-foreground text-2xl font-semibold tracking-tight md:text-3xl">
          It starts when you get here.
        </TypingAnimation>
      </div>
    </div>
  )
}
