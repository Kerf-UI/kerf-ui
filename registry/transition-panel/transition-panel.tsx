'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { Children, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { createTransitionPanel } from './transition-panel.core'
import { transitionPanelStyles, type TransitionPreset } from './transition-panel.styles'

export type { TransitionPreset } from './transition-panel.styles'

export type TransitionPanelProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** One child per panel. */
  children: ReactNode
  /** Index of the panel to show. */
  activeIndex: number
  /** How panels swap. */
  preset?: TransitionPreset
  /** Length of the swap, in milliseconds. */
  duration?: number
}

/**
 * Panels that swap with an animated transition when `activeIndex` changes, typically driven by
 * tabs. The container's height follows the panel that is showing.
 */
export function TransitionPanel({
  children,
  activeIndex,
  preset = 'slide',
  duration = 520,
  className,
  ...props
}: TransitionPanelProps) {
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<ReturnType<typeof createTransitionPanel>>(null)
  // why: `hidden` is rendered once and never changes in React, so the engine owns it afterwards.
  const [initial] = useState(activeIndex)
  const options = { index: activeIndex, preset, duration }

  useEffect(() => {
    const instance = createTransitionPanel(root.current!, options)
    panel.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => panel.current?.update(options))

  return (
    <div ref={root} className={transitionPanelStyles({ className })} {...props}>
      {Children.toArray(children).map((child, i) => (
        <div key={i} data-panel="" hidden={i !== initial}>
          {child}
        </div>
      ))}
    </div>
  )
}
