import { MorphingText } from '../morphing-text'

const texts = ['Hello', 'Morphing', 'Text', 'Animation', 'Kerf', 'Smooth', 'Transition']

export default function MorphingTextDefault() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <MorphingText texts={texts} />
    </div>
  )
}
