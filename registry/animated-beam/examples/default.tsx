import { useRef, type ReactNode, type Ref } from 'react'
import { AnimatedBeam } from '../animated-beam'

function Circle({
  ref,
  className = '',
  children,
}: {
  ref?: Ref<HTMLDivElement>
  className?: string
  children: ReactNode
}) {
  return (
    <div
      ref={ref}
      className={`border-border bg-card text-foreground z-10 flex size-12 items-center justify-center rounded-full border-2 p-3 shadow-sm ${className}`}
    >
      {children}
    </div>
  )
}

function Icon({ children }: { children: ReactNode }) {
  return (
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
      {children}
    </svg>
  )
}

export default function AnimatedBeamDefault() {
  const containerRef = useRef<HTMLDivElement>(null)
  const file = useRef<HTMLDivElement>(null)
  const database = useRef<HTMLDivElement>(null)
  const chat = useRef<HTMLDivElement>(null)
  const hub = useRef<HTMLDivElement>(null)
  const globe = useRef<HTMLDivElement>(null)
  const bolt = useRef<HTMLDivElement>(null)
  const user = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={containerRef}
      className="relative flex h-[300px] w-full items-center justify-center overflow-hidden p-10"
    >
      <div className="flex size-full max-h-[200px] max-w-lg flex-col items-stretch justify-between gap-10">
        <div className="flex items-center justify-between">
          <Circle ref={file}>
            <Icon>
              <path d="M7 3h7l4 4v14H7z" />
              <path d="M14 3v4h4" />
            </Icon>
          </Circle>
          <Circle ref={globe}>
            <Icon>
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
            </Icon>
          </Circle>
        </div>
        <div className="flex items-center justify-between">
          <Circle ref={database}>
            <Icon>
              <ellipse cx="12" cy="6" rx="7" ry="3" />
              <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
            </Icon>
          </Circle>
          <Circle ref={hub} className="size-16 overflow-hidden p-0">
            <img src="/kerf-mark-black.svg" alt="Kerf" className="size-full dark:hidden" />
            <img src="/kerf-mark-white.svg" alt="Kerf" className="hidden size-full dark:block" />
          </Circle>
          <Circle ref={bolt}>
            <Icon>
              <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
            </Icon>
          </Circle>
        </div>
        <div className="flex items-center justify-between">
          <Circle ref={chat}>
            <Icon>
              <path d="M4 5h16v11H9l-5 4z" />
            </Icon>
          </Circle>
          <Circle ref={user}>
            <Icon>
              <circle cx="12" cy="9" r="3.5" />
              <path d="M5 20a7 7 0 0 1 14 0" />
            </Icon>
          </Circle>
        </div>
      </div>

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={file}
        toRef={hub}
        curvature={-75}
        endYOffset={-10}
      />
      <AnimatedBeam containerRef={containerRef} fromRef={database} toRef={hub} />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={chat}
        toRef={hub}
        curvature={75}
        endYOffset={10}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={globe}
        toRef={hub}
        curvature={-75}
        endYOffset={-10}
        delay={0.4}
      />
      <AnimatedBeam containerRef={containerRef} fromRef={bolt} toRef={hub} delay={0.4} />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={user}
        toRef={hub}
        curvature={75}
        endYOffset={10}
        delay={0.4}
      />
    </div>
  )
}
