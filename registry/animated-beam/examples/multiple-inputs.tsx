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

const sources = [
  <Icon key="file">
    <path d="M7 3h7l4 4v14H7z" />
    <path d="M14 3v4h4" />
  </Icon>,
  <Icon key="database">
    <ellipse cx="12" cy="6" rx="7" ry="3" />
    <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
  </Icon>,
  <Icon key="chat">
    <path d="M4 5h16v11H9l-5 4z" />
  </Icon>,
  <Icon key="globe">
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
  </Icon>,
  <Icon key="user">
    <circle cx="12" cy="9" r="3.5" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </Icon>,
]

export default function AnimatedBeamMultipleInputs() {
  const containerRef = useRef<HTMLDivElement>(null)
  const inputs = useRef<(HTMLDivElement | null)[]>([])
  const hub = useRef<HTMLDivElement>(null)
  const output = useRef<HTMLDivElement>(null)
  // Beams take refs, so each input gets a ref object that points into the array.
  const inputRefs = sources.map((_, i) => ({
    get current() {
      return inputs.current[i] ?? null
    },
  }))

  return (
    <div
      ref={containerRef}
      className="relative flex h-[400px] w-full items-center justify-center overflow-hidden p-10"
    >
      <div className="flex size-full max-w-lg items-stretch justify-between gap-10">
        <div className="flex flex-col justify-center gap-2">
          {sources.map((icon, i) => (
            <Circle key={i} ref={(el) => void (inputs.current[i] = el)}>
              {icon}
            </Circle>
          ))}
        </div>
        <div className="flex flex-col justify-center">
          <Circle ref={hub} className="size-16 overflow-hidden p-0">
            <img src="/kerf-mark-black.svg" alt="Kerf" className="size-full dark:hidden" />
            <img src="/kerf-mark-white.svg" alt="Kerf" className="hidden size-full dark:block" />
          </Circle>
        </div>
        <div className="flex flex-col justify-center">
          <Circle ref={output}>
            <Icon>
              <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
            </Icon>
          </Circle>
        </div>
      </div>

      {inputRefs.map((ref, i) => (
        <AnimatedBeam
          key={i}
          containerRef={containerRef}
          fromRef={ref}
          toRef={hub}
          delay={i * 0.3}
        />
      ))}
      <AnimatedBeam containerRef={containerRef} fromRef={hub} toRef={output} delay={1.5} />
    </div>
  )
}
