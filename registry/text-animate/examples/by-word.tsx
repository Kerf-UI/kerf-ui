import { TextAnimate } from '../text-animate'

export default function TextAnimateByWord() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextAnimate
        animation="slideUp"
        by="word"
        className="text-foreground max-w-xl text-center text-3xl font-semibold tracking-tight md:text-4xl"
      >
        Copy the code, own the component, ship it by lunch.
      </TextAnimate>
    </div>
  )
}
