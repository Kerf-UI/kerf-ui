import { AnimatedSpan, Terminal, TypingAnimation } from '../terminal'

export default function TerminalInstall() {
  return (
    <Terminal>
      <TypingAnimation>$ npx @kerfui/cli@latest add shimmer-button</TypingAnimation>
      <AnimatedSpan className="text-primary">✔ Found shimmer-button.</AnimatedSpan>
      <AnimatedSpan className="text-primary">✔ Installing dependencies.</AnimatedSpan>
      <AnimatedSpan className="text-primary">✔ Created 2 files:</AnimatedSpan>
      <AnimatedSpan className="text-muted-foreground pl-4">
        - kerf/shimmer-button/shimmer-button.styles.ts
      </AnimatedSpan>
      <AnimatedSpan className="text-muted-foreground pl-4">
        - kerf/shimmer-button/shimmer-button.tsx
      </AnimatedSpan>
      <TypingAnimation className="text-muted-foreground">
        Done. The code is yours to edit.
      </TypingAnimation>
    </Terminal>
  )
}
