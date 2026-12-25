import { PressWeightText } from '../press-weight-text'

export default function PressWeightTextDefault() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center overflow-hidden p-8">
      <div className="flex w-full flex-col items-center">
        <PressWeightText text="Kerf UI" />
        <p className="text-muted-foreground mt-4 font-mono text-xs">Press and hold on the word.</p>
      </div>
    </div>
  )
}
