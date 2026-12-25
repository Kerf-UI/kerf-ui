// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { interactiveGridPatternStyles } from './interactive-grid-pattern.styles'

export type InteractiveGridPatternProps = ComponentProps<'svg'> & {
  /** Width of one square in pixels. */
  width?: number
  /** Height of one square in pixels. */
  height?: number
  /** Number of squares across and down, as [columns, rows]. */
  squares?: readonly [number, number]
  /** Classes for every square, such as `hover:fill-primary`. */
  squaresClassName?: string
}

/** A grid whose squares light up under the pointer. Styled with CSS :hover only, so hovering costs no JavaScript. */
export function InteractiveGridPattern({
  width = 40,
  height = 40,
  squares = [24, 24],
  className,
  squaresClassName,
  ...props
}: InteractiveGridPatternProps) {
  const [columns, rows] = squares
  const styles = interactiveGridPatternStyles()
  const squareClass = styles.square({ className: squaresClassName })

  return (
    <svg
      width={width * columns}
      height={height * rows}
      className={styles.root({ className })}
      {...props}
    >
      {Array.from({ length: columns * rows }, (_, index) => (
        <rect
          key={index}
          x={(index % columns) * width}
          y={Math.floor(index / columns) * height}
          width={width}
          height={height}
          className={squareClass}
        />
      ))}
    </svg>
  )
}
