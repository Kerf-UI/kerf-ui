'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createConfettiButton, type ConfettiOptions } from './confetti.core'
import { confettiButtonStyles } from './confetti.styles'

export { fireConfetti, type ConfettiPreset } from './confetti.core'

export type ConfettiButtonProps = ComponentProps<'button'> & Partial<ConfettiOptions>

/** A button that throws confetti from where it sits. Colours come from the theme at fire time. */
export function ConfettiButton({
  preset,
  colors,
  emoji,
  options,
  className,
  children,
  type = 'button',
  ...props
}: ConfettiButtonProps) {
  const root = useRef<HTMLButtonElement>(null)
  const trigger = useRef<ReturnType<typeof createConfettiButton>>(null)
  const config = { preset, colors, emoji, options }

  useEffect(() => {
    const instance = createConfettiButton(root.current!, config)
    trigger.current = instance
    return () => instance.destroy()
    // why: the listener is attached once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => trigger.current?.update(config))

  return (
    <button
      ref={root}
      type={type}
      className={confettiButtonStyles({ class: className })}
      {...props}
    >
      {children}
    </button>
  )
}
