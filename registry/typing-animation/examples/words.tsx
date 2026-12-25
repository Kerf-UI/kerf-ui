import { TypingAnimation } from '../typing-animation'

const words = ['Copy the code.', 'Own the component.', 'Ship it by lunch.']

export default function TypingAnimationWords() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TypingAnimation
        words={words}
        loop
        className="text-foreground text-3xl font-semibold tracking-tight md:text-4xl"
      />
    </div>
  )
}
