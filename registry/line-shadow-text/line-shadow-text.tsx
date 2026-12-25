// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { lineShadowTextStyles, stylesheet, type LineShadowTag } from './line-shadow-text.styles'

export type LineShadowTextProps = ComponentProps<'span'> & {
  /** Colour of the shadow lines, any CSS colour. */
  shadowColor?: string
  /** The tag to render. */
  as?: LineShadowTag
}

/** Text with a shadow made of thin moving diagonal lines. Pure CSS. */
export function LineShadowText({
  shadowColor = 'var(--muted-foreground)',
  as: Tag = 'span',
  className,
  style,
  children,
  ...props
}: LineShadowTextProps) {
  const { root, shadow } = lineShadowTextStyles()
  // Typed as a span: every allowed tag takes the same props.
  const Element = Tag as 'span'

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Element
        className={root({ className })}
        style={{ '--kerf-shadow': shadowColor, ...style } as CSSProperties}
        {...props}
      >
        <span className={shadow()} aria-hidden="true">
          {children}
        </span>
        {children}
      </Element>
    </>
  )
}
