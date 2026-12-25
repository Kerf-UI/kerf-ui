import { DiaTextReveal } from '../dia-text-reveal'

export default function DiaTextRevealColors() {
  return (
    <DiaTextReveal
      className="text-5xl font-bold tracking-tight sm:text-6xl"
      colors={['var(--primary)', 'var(--destructive)', 'var(--highlight)', 'var(--primary)']}
      delay={0.35}
      duration={2.4}
      text="Made with care"
    />
  )
}
