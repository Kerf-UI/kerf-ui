import { Ripple } from '../ripple'

export default function RippleDefault() {
  return (
    <div className="bg-background relative flex h-[500px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <p className="text-foreground z-10 text-center text-5xl font-medium tracking-tighter whitespace-pre-wrap">
        Ripple
      </p>
      <Ripple />
    </div>
  )
}
