// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { interactiveHoverButtonStyles, stylesheet } from './interactive-hover-button.styles'

export type InteractiveHoverButtonProps = ComponentProps<'button'>

/** A button whose dot grows to fill it on hover while the label slides out and an arrow slides in. CSS only. */
export function InteractiveHoverButton({
  className,
  children,
  ...props
}: InteractiveHoverButtonProps) {
  const styles = interactiveHoverButtonStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button type="button" className={styles.root({ className })} {...props}>
        <span className={styles.fill()} aria-hidden="true" />
        <span className={styles.row()}>
          <span className={styles.dot()} />
          <span className={styles.label()}>{children}</span>
        </span>
        <span className={styles.reveal()} aria-hidden="true">
          <span>{children}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      </button>
    </>
  )
}
