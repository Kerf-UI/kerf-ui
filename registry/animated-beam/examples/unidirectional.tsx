import { useRef, type ReactNode, type Ref } from 'react'
import { AnimatedBeam } from '../animated-beam'

function Circle({ ref, children }: { ref?: Ref<HTMLDivElement>; children: ReactNode }) {
  return (
    <div
      ref={ref}
      className="border-border bg-card text-foreground z-10 flex size-12 items-center justify-center rounded-full border-2 p-3 shadow-sm"
    >
      {children}
    </div>
  )
}

export default function AnimatedBeamUnidirectional() {
  const containerRef = useRef<HTMLDivElement>(null)
  const source = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-[500px] items-center justify-center overflow-hidden p-10"
    >
      <div className="flex size-full items-center justify-between">
        <Circle ref={source}>
          <svg
            viewBox="0 0 24 24"
            className="size-full"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
        </Circle>
        <Circle ref={target}>
          <svg
            viewBox="0 0 24 24"
            className="size-full"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <ellipse cx="12" cy="6" rx="7" ry="3" />
            <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
          </svg>
        </Circle>
      </div>
      <AnimatedBeam containerRef={containerRef} fromRef={source} toRef={target} duration={3} />
    </div>
  )
}
