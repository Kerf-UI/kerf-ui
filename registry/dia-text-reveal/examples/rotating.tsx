import { DiaTextReveal } from '../dia-text-reveal'

export default function DiaTextRevealRotating() {
  return (
    <h2 className="text-foreground text-center text-3xl font-semibold tracking-tight sm:text-4xl">
      Components you can{' '}
      <DiaTextReveal
        repeat
        repeatDelay={1.2}
        text={['copy', 'read in a minute', 'make your own']}
      />
    </h2>
  )
}
