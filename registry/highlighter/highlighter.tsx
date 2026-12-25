'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import {
  createHighlighter,
  type HighlighterAction,
  type HighlighterOptions,
} from './highlighter.core'
import { highlighterStyles } from './highlighter.styles'

export type HighlighterProps = ComponentProps<'span'> & {
  action?: HighlighterAction
  color?: string
  strokeWidth?: number
  animationDuration?: number
  iterations?: number
  padding?: number
  multiline?: boolean
  trigger?: 'view' | 'load'
}

/** Marks a phrase as if by hand: a highlighter, an underline, a circle... Drawn when it scrolls into view. */
export function Highlighter({
  action = 'highlight',
  color,
  strokeWidth = 1.5,
  animationDuration = 600,
  iterations = 2,
  padding = 2,
  multiline = true,
  trigger = 'view',
  className,
  children,
  ...props
}: HighlighterProps) {
  const root = useRef<HTMLSpanElement>(null)
  const mark = useRef<ReturnType<typeof createHighlighter>>(null)
  const options: HighlighterOptions = {
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
    trigger,
  }

  useEffect(() => {
    const instance = createHighlighter(root.current!, options)
    mark.current = instance
    return () => instance.destroy()
    // why: the mark is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => mark.current?.update(options))

  return (
    <span ref={root} className={highlighterStyles({ className })} {...props}>
      {children}
    </span>
  )
}
