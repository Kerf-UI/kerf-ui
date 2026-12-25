// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { shinyButtonStyles, stylesheet } from './shiny-button.styles'

export type ShinyButtonProps = ComponentProps<'button'>

/** A neutral pill whose label catches a sweep of light, and that springs when pressed. CSS only. */
export function ShinyButton({ className, children, ...props }: ShinyButtonProps) {
  const styles = shinyButtonStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button type="button" className={styles.root({ className })} {...props}>
        <span className={styles.label()}>{children}</span>
        <span className={styles.sheen()} aria-hidden="true" />
      </button>
    </>
  )
}
