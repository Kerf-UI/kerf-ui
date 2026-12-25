import { LineShadowText } from '../line-shadow-text'

export default function LineShadowTextDefault() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <h1 className="text-foreground text-center text-5xl leading-none font-semibold tracking-tighter md:text-7xl">
        Ship <LineShadowText>fast</LineShadowText>
      </h1>
    </div>
  )
}
