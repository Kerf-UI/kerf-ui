import { HyperText } from '../hyper-text'

export default function HyperTextDefault() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <HyperText>Hover me</HyperText>
    </div>
  )
}
