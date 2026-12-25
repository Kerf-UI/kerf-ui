'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useRef, type ComponentProps, type CSSProperties, type ElementType } from 'react'
import { createAnimatedGroup, type AnimatedGroupWhen } from './animated-group.core'
import {
  animatedGroupStyles,
  stylesheet,
  type AnimatedGroupDirection,
  type AnimatedGroupPreset,
} from './animated-group.styles'

export type AnimatedGroupProps = ComponentProps<'div'> & {
  /** The way each child comes in. */
  preset?: AnimatedGroupPreset
  /** Where `slide` and `blur-slide` come from. */
  direction?: AnimatedGroupDirection
  /** Start on mount, or when the group first scrolls into view. */
  when?: AnimatedGroupWhen
  /** Time between one child and the next, in milliseconds. */
  stagger?: number
  /** Time before the first child, in milliseconds. */
  delay?: number
  /** Duration of each child's animation, in milliseconds. Defaults to the preset's own. */
  duration?: number
  /** The element to render. */
  as?: ElementType
}

/** Brings its children in one after the other. The animation is CSS; the children are its direct children. */
export function AnimatedGroup({
  preset = 'blur-slide',
  direction = 'up',
  when = 'view',
  stagger = 80,
  delay = 0,
  duration,
  as: Tag = 'div',
  className,
  style,
  children,
  ...props
}: AnimatedGroupProps) {
  const root = useRef<HTMLElement>(null)
  const instance = useRef<ReturnType<typeof createAnimatedGroup>>(null)

  useEffect(() => {
    const created = createAnimatedGroup(root.current!, { when })
    instance.current = created
    return () => created.destroy()
    // why: the engine is created once; a change of `when` goes through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => instance.current?.update({ when }))

  const vars = {
    '--kerf-ag-stagger': `${stagger}ms`,
    '--kerf-ag-delay': `${delay}ms`,
    ...(duration === undefined ? null : { '--kerf-ag-duration': `${duration}ms` }),
    ...style,
  } as CSSProperties

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Tag
        ref={root}
        className={animatedGroupStyles({ className })}
        data-preset={preset}
        data-direction={direction}
        style={vars}
        {...props}
      >
        {children}
      </Tag>
    </>
  )
}
