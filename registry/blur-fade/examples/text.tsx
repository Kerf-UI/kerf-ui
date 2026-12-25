import { BlurFade } from '../blur-fade'

export default function Text() {
  return (
    <section className="flex flex-col gap-2 text-center">
      <BlurFade delay={0.25} inView>
        <h2 className="text-foreground text-4xl font-bold tracking-tighter sm:text-5xl">
          Ship the interface
        </h2>
      </BlurFade>
      <BlurFade delay={0.5} inView>
        <p className="text-muted-foreground text-xl tracking-tight text-pretty sm:text-2xl">
          One registry, two frameworks.
        </p>
      </BlurFade>
    </section>
  )
}
