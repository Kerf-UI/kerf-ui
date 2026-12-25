// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { shimmerButtonStyles, shimmerVars, stylesheet } from './shimmer-button.styles'

export type ShimmerButtonProps = ComponentProps<'button'> & {
  /** Colour of the light that travels round the edge. */
  shimmerColor?: string
  /** Width of the lit edge, as a CSS length. */
  shimmerSize?: string
  /** Time for the light to cross the button. */
  shimmerDuration?: string
  /** Corner radius, as a CSS length. */
  borderRadius?: string
  /** The button's fill, any CSS background. */
  background?: string
}

/** A pill with a light that runs round its edge and a soft glint that sweeps across. CSS only: nothing runs on each frame. */
export function ShimmerButton({
  shimmerColor = 'var(--primary-foreground)',
  shimmerSize = '1.5px',
  shimmerDuration = '3s',
  borderRadius = '99px',
  background = 'var(--primary)',
  className,
  style,
  children,
  ...props
}: ShimmerButtonProps) {
  const styles = shimmerButtonStyles()
  const vars = shimmerVars({ shimmerColor, shimmerSize, shimmerDuration, borderRadius, background })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        type="button"
        className={styles.root({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        <span className={styles.sweep()} aria-hidden="true" />
        <span className={styles.edge()} aria-hidden="true" />
        <span className={styles.label()}>{children}</span>
      </button>
    </>
  )
}
