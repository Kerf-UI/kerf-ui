import { TextAnimate } from '../text-animate'

export default function TextAnimateByLine() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <TextAnimate
        animation="fadeIn"
        by="line"
        className="text-muted-foreground space-y-2 text-center text-xl"
      >
        {'Pick a component.\nCopy it into your project.\nMake it yours.'}
      </TextAnimate>
    </div>
  )
}
