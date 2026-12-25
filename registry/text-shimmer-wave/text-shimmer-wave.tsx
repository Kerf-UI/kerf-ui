// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import type { ComponentProps, CSSProperties } from 'react'
import {
  shimmerWave,
  stylesheet,
  textShimmerWaveStyles,
  type TextShimmerWaveTiming,
} from './text-shimmer-wave.styles'

export type TextShimmerWaveProps = Omit<ComponentProps<'p'>, 'children'> &
  TextShimmerWaveTiming & {
    /** The text the wave runs through. */
    children: string
    /** The element to render. */
    as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
  }

/**
 * A shimmer that runs through the letters one by one: each lifts a little and brightens as the
 * wave passes. Pure CSS (one animation, one index variable per letter). Screen readers get the
 * text once, not letter by letter.
 */
export function TextShimmerWave({
  children,
  as = 'p',
  duration,
  spread,
  pause,
  lift,
  grow,
  className,
  style,
  ...props
}: TextShimmerWaveProps) {
  // why: one intrinsic type stands for the whole union, so props type-check.
  const Tag = as as 'p'
  const styles = textShimmerWaveStyles()
  const { words, vars } = shimmerWave(children, { duration, spread, pause, lift, grow })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Tag
        className={styles.root({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        <span className={styles.sr()}>{children}</span>
        <span aria-hidden="true">
          {words.map((word) =>
            word.space ? (
              word.chars.join('')
            ) : (
              <span key={word.start} className={styles.word()}>
                {word.chars.map((char, j) => (
                  <span
                    key={j}
                    className={styles.char()}
                    style={{ '--i': word.start + j } as CSSProperties}
                  >
                    {char}
                  </span>
                ))}
              </span>
            ),
          )}
        </span>
      </Tag>
    </>
  )
}
