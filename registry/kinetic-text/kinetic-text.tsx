// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, ElementType } from 'react'
import { kineticTextStyles, splitWords, stylesheet } from './kinetic-text.styles'

export type KineticTextProps = Omit<ComponentProps<'h1'>, 'children'> & {
  /** The text. Each letter reacts to the pointer. */
  text: string
  /** The element to render. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div'
}

/**
 * A heading whose letters swell as the pointer passes over them. Pure CSS, so it
 * runs without JavaScript. Use a variable font: the weight goes from 300 to 900.
 */
export function KineticText({ text, as: Tag = 'h1', className, ...props }: KineticTextProps) {
  const Element = Tag as ElementType

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <Element className={kineticTextStyles({ className })} {...props}>
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {splitWords(text).map((letters, w) => (
            <span key={w}>
              {w > 0 && ' '}
              <span className="kerf-kinetic-word">
                {letters.map((letter, i) => (
                  <span key={i} className="kerf-kinetic-letter">
                    {letter}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
      </Element>
    </>
  )
}
