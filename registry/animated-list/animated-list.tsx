'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createAnimatedList } from './animated-list.core'
import { animatedListStyles } from './animated-list.styles'

export type AnimatedListProps = ComponentProps<'div'> & {
  /** Milliseconds between one item appearing and the next. */
  delay?: number
}

/**
 * A list whose children appear one after the other, newest on top, once it is on
 * screen. Each child can be any element: they are not wrapped.
 */
export function AnimatedList({ delay = 1000, className, ...props }: AnimatedListProps) {
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<ReturnType<typeof createAnimatedList>>(null)

  useEffect(() => {
    const instance = createAnimatedList(root.current!, { delay })
    list.current = instance
    return () => instance.destroy()
    // why: the list is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => list.current?.update({ delay }))

  return <div ref={root} className={animatedListStyles({ className })} {...props} />
}
