'use client'
// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { createToolbarDynamic } from './toolbar-dynamic.core'
import { toolbarDynamicStyles } from './toolbar-dynamic.styles'

export type ToolbarDynamicProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The resting toolbar. Any element with `data-toolbar-open` opens the panel. */
  children: ReactNode
  /** What the toolbar grows into, next to a back button. A field in it gets focus. */
  panel: ReactNode
  /** Controlled state. Leave it out for an uncontrolled toolbar. */
  open?: boolean
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean
  /** Called when the user opens or closes it. */
  onOpenChange?: (open: boolean) => void
  /** Width of the open toolbar, in pixels. */
  width?: number
  /** Name of the resting toolbar, for screen readers. */
  label?: string
  /** Name of the back button. */
  backLabel?: string
}

/** A toolbar that grows into a panel, a search field for example, and shrinks back. */
export function ToolbarDynamic({
  children,
  panel,
  open,
  defaultOpen = false,
  onOpenChange,
  width = 300,
  label = 'Toolbar',
  backLabel = 'Back',
  className,
  ...props
}: ToolbarDynamicProps) {
  const s = toolbarDynamicStyles()
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const control = useRef<ReturnType<typeof createToolbarDynamic>>(null)
  // The markup only describes the first state; the controller owns it from then on.
  const [first] = useState(open ?? defaultOpen)

  useEffect(() => {
    const instance = createToolbarDynamic(root.current!, { open: first, width, onOpenChange })
    control.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => control.current?.update({ open, width, onOpenChange }))

  return (
    <div
      ref={root}
      className={s.root({ className })}
      data-state={first ? 'open' : 'closed'}
      {...props}
    >
      <div className={s.surface()} data-toolbar-surface="">
        <div
          className={s.idle()}
          role="group"
          aria-label={label}
          hidden={first}
          data-toolbar-idle=""
        >
          {children}
        </div>
        <div id={id} className={s.panel()} hidden={!first} data-toolbar-panel="">
          <button type="button" className={s.button()} aria-label={backLabel} data-toolbar-close="">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          {panel}
        </div>
      </div>
    </div>
  )
}
