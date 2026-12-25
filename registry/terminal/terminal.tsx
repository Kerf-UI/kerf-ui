'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createTerminal, type TerminalOptions } from './terminal.core'
import { stylesheet, terminalStyles } from './terminal.styles'

export type TerminalProps = ComponentProps<'div'> & Partial<TerminalOptions>

/**
 * A terminal window that plays its lines in order: `TypingAnimation` types a
 * command, `AnimatedSpan` fades an output line in.
 */
export function Terminal({
  sequence = true,
  startOnView = true,
  className,
  children,
  ...props
}: TerminalProps) {
  const s = terminalStyles()
  const root = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof createTerminal>>(null)
  const options = { sequence, startOnView }

  useEffect(() => {
    const instance = createTerminal(root.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: the lines are played once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={s.root({ class: className })} {...props}>
        <div className={s.header()} aria-hidden="true">
          <span className={s.dot()} />
          <span className={s.dot()} />
          <span className={s.dot()} />
        </div>
        <pre className={s.body()}>
          <code className={s.code()}>{children}</code>
        </pre>
      </div>
    </>
  )
}

export type AnimatedSpanProps = ComponentProps<'div'> & {
  /** Milliseconds to wait: after the previous line in a sequence, or from the start otherwise. */
  delay?: number
}

/** An output line that fades in. */
export function AnimatedSpan({ delay = 0, className, children, ...props }: AnimatedSpanProps) {
  return (
    <div
      data-terminal-item="span"
      data-state="idle"
      data-delay={delay}
      className={terminalStyles().span({ class: className })}
      {...props}
    >
      {children}
    </div>
  )
}

export type TypingAnimationProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The text to type. */
  children: string
  /** Milliseconds to wait: after the previous line in a sequence, or from the start otherwise. */
  delay?: number
  /** Milliseconds per character. */
  duration?: number
}

/** A command that types itself out, with a caret. The real text stays readable to screen readers. */
export function TypingAnimation({
  children,
  delay = 0,
  duration = 40,
  className,
  ...props
}: TypingAnimationProps) {
  const s = terminalStyles()
  return (
    <div
      data-terminal-item="typing"
      data-state="idle"
      data-delay={delay}
      data-duration={duration}
      className={s.typing({ class: className })}
      {...props}
    >
      <span className={s.source()}>{children}</span>
      <span className={s.typed()} data-terminal-typed aria-hidden="true" />
    </div>
  )
}
