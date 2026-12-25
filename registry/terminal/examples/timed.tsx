import { AnimatedSpan, Terminal, TypingAnimation } from '../terminal'

export default function TerminalTimed() {
  return (
    <Terminal sequence={false}>
      <TypingAnimation delay={0}>$ ls</TypingAnimation>
      <AnimatedSpan delay={800} className="text-highlight">
        components docs registry
      </AnimatedSpan>
      <TypingAnimation delay={1600}>$ cd registry</TypingAnimation>
      <TypingAnimation delay={2400}>$ pwd</TypingAnimation>
      <AnimatedSpan delay={3200} className="text-primary">
        /home/you/kerf-ui/registry
      </AnimatedSpan>
    </Terminal>
  )
}
