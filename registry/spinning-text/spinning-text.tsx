// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { spinningLetters, spinningTextStyles, stylesheet } from './spinning-text.styles'

export type SpinningTextProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The text to set on the ring. End it with a separator such as • to make the loop read well. */
  text: string
  /** Seconds for one full turn. */
  duration?: number
  /** Turn counter-clockwise. */
  reverse?: boolean
  /** Radius of the ring, in `ch` (the width of a "0"). Grows with the text when left out. */
  radius?: number
  /** Content for the middle of the ring. */
  children?: ReactNode
}

/** Text set on a circle that turns slowly. Pure CSS: nothing runs in JavaScript. */
export function SpinningText({
  text,
  duration = 10,
  reverse = false,
  radius,
  children,
  className,
  style,
  ...props
}: SpinningTextProps) {
  const letters = spinningLetters(text)
  const styles = spinningTextStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={styles.root({ className })}
        style={
          {
            '--total': letters.length,
            '--kerf-spin-duration': `${duration}s`,
            '--kerf-spin-direction': reverse ? 'reverse' : 'normal',
            ...(radius != null && { '--kerf-spin-r': radius }),
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        <span className="sr-only">{text}</span>
        <div className={styles.ring()} aria-hidden="true">
          {letters.map((letter, i) => (
            <span key={i} className={styles.letter()} style={{ '--i': i } as CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
        {children && <div className={styles.center()}>{children}</div>}
      </div>
    </>
  )
}
