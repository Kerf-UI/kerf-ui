import { TextAnimate } from '../text-animate'

export default function TextAnimateByCharacter() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextAnimate
        animation="blurInUp"
        by="character"
        className="text-foreground text-4xl font-semibold tracking-tight md:text-5xl"
      >
        Interfaces that feel alive
      </TextAnimate>
    </div>
  )
}
