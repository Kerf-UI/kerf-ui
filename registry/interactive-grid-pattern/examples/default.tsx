import { InteractiveGridPattern } from '../interactive-grid-pattern'

export default function InteractiveGridPatternDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
      <InteractiveGridPattern className="inset-x-0 inset-y-[-30%] h-[200%] skew-y-12 [mask-image:radial-gradient(400px_circle_at_center,white,transparent)]" />
    </div>
  )
}
