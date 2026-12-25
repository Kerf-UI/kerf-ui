'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useMemo, useRef, type ComponentProps, type CSSProperties } from 'react'
import {
  DEFAULT_STAGGER,
  createTextAnimate,
  splitText,
  type TextAnimateBy,
  type TextAnimation,
} from './text-animate.core'
import { stylesheet, textAnimateStyles } from './text-animate.styles'

export type TextAnimateProps = Omit<ComponentProps<'p'>, 'children'> & {
  /** The text to animate. Use `\n` to start a new line with `by="line"`. */
  children: string
  /** The element to render. */
  as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li' | 'section' | 'article'
  /** The preset each piece plays. */
  animation?: TextAnimation
  /** What a piece is: the whole text, a word, a character or a line. */
  by?: TextAnimateBy
  /** Time before the first piece starts, in milliseconds. */
  delay?: number
  /** Duration of one piece, in milliseconds. */
  duration?: number
  /** Pause between two pieces, in milliseconds. Defaults to a value that suits `by`. */
  stagger?: number
  /** Wait for the text to scroll into view. */
  startOnView?: boolean
  /** Animate the first time only, instead of on every return into view. */
  once?: boolean
  /** Class applied to each animated piece. */
  segmentClassName?: string
}

/** Text that reveals itself word by word, letter by letter or line by line. The animation is CSS. */
export function TextAnimate({
  children,
  as = 'p',
  animation = 'blurInUp',
  by = 'word',
  delay = 0,
  duration = 600,
  stagger,
  startOnView = true,
  once = false,
  segmentClassName,
  className,
  style,
  ...props
}: TextAnimateProps) {
  // why: one intrinsic type stands for the whole union, so props and ref type-check.
  const Tag = as as 'p'
  const root = useRef<HTMLParagraphElement>(null)
  const anim = useRef<ReturnType<typeof createTextAnimate>>(null)
  const tokens = useMemo(() => splitText(children, by), [children, by])
  const styles = textAnimateStyles()
  const seg = (index: number, content: string) => (
    <span
      key={index}
      className={`kerf-ta-seg${segmentClassName ? ` ${segmentClassName}` : ''}`}
      style={{ '--i': index } as CSSProperties}
    >
      {content}
    </span>
  )

  useEffect(() => {
    const instance = createTextAnimate(root.current!, { startOnView, once })
    anim.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => anim.current?.update({ startOnView, once }))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Tag
        ref={root}
        className={styles.root({ className: `kerf-ta ${className ?? ''}` })}
        data-animation={animation}
        data-by={by}
        style={
          {
            '--kerf-ta-delay': `${delay}ms`,
            '--kerf-ta-duration': `${duration}ms`,
            '--kerf-ta-stagger': `${stagger ?? DEFAULT_STAGGER[by]}ms`,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        <span className={styles.sr()}>{children}</span>
        <span className={styles.body()} aria-hidden="true">
          {tokens.map((token, i) =>
            token.kind === 'space' ? (
              token.text
            ) : token.kind === 'segment' ? (
              seg(token.index, token.text)
            ) : (
              <span key={i} className="kerf-ta-word">
                {token.chars.map((c) => seg(c.index, c.text))}
              </span>
            ),
          )}
        </span>
      </Tag>
    </>
  )
}
