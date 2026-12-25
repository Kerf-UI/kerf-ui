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

export default function AnimatedBeamBidirectional() {
  const containerRef = useRef<HTMLDivElement>(null)
  const client = useRef<HTMLDivElement>(null)
  const server = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-[500px] items-center justify-center overflow-hidden p-10"
    >
      <div className="flex size-full items-center justify-between">
        <Circle ref={client}>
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
            <circle cx="12" cy="9" r="3.5" />
            <path d="M5 20a7 7 0 0 1 14 0" />
          </svg>
        </Circle>
        <Circle ref={server}>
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
            <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
          </svg>
        </Circle>
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={client}
        toRef={server}
        startYOffset={10}
        endYOffset={10}
        curvature={-20}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={client}
        toRef={server}
        startYOffset={-10}
        endYOffset={-10}
        curvature={20}
        reverse
        delay={1.5}
      />
    </div>
  )
}
