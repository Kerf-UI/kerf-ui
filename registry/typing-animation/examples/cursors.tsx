import { TypingAnimation } from '../typing-animation'

const styles = ['line', 'block', 'underscore'] as const

export default function TypingAnimationCursors() {
  return (
    <div className="bg-background flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-lg border p-8">
      <ul className="space-y-4">
        {styles.map((cursorStyle) => (
          <li key={cursorStyle} className="text-foreground flex items-baseline gap-4 text-2xl">
            <span className="text-muted-foreground w-28 text-sm">{cursorStyle}</span>
            <TypingAnimation
              cursorStyle={cursorStyle}
              loop
              words={['Hello, world.', 'Hello, Kerf.']}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
