import { TextAnimate } from '../text-animate'

export default function TextAnimatePlayful() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <div className="space-y-6 text-center">
        <TextAnimate
          animation="rotateIn"
          by="character"
          stagger={60}
          className="text-primary text-5xl font-bold tracking-tight"
        >
          Wavy motion!
        </TextAnimate>
        <TextAnimate
          animation="scaleUp"
          by="text"
          delay={700}
          className="text-muted-foreground text-xl"
        >
          Scale up, all at once
        </TextAnimate>
      </div>
    </div>
  )
}
