'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createPointer } from './pointer.core'
import { pointerStyles } from './pointer.styles'

export type PointerProps = ComponentProps<'div'>

/**
 * Replaces the cursor with your own element while the pointer is over the parent.
 * Place it inside the element it should cover. Children replace the default arrow.
 */
export function Pointer({ children, className, ...props }: PointerProps) {
  const root = useRef<HTMLDivElement>(null)
  const { root: rootClass, arrow } = pointerStyles()

  useEffect(() => {
    const instance = createPointer(root.current!)
    return () => instance.destroy()
  }, [])

  return (
    <div ref={root} aria-hidden="true" className={rootClass({ className })} {...props}>
      {children ?? (
        <svg viewBox="0 0 16 16" strokeWidth="1" className={`${arrow()} size-6`}>
          <path d="M14.082 2.182a.5.5 0 0 1 .103.557L8.528 15.467a.5.5 0 0 1-.917-.007L5.57 10.694.803 8.652a.5.5 0 0 1-.006-.916l12.728-5.657a.5.5 0 0 1 .556.103z" />
        </svg>
      )}
    </div>
  )
}
