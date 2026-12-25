import { LineShadowText } from '../line-shadow-text'

export default function LineShadowTextAccent() {
  return (
    <div className="bg-background flex h-64 w-full items-center justify-center overflow-hidden rounded-lg border px-6">
      <LineShadowText
        as="h2"
        shadowColor="var(--primary)"
        className="text-foreground text-5xl leading-none font-bold tracking-tighter md:text-7xl"
      >
        Make it yours
      </LineShadowText>
    </div>
  )
}
