// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { comicTextStyles, stylesheet } from './comic-text.styles'

export type ComicTextProps = ComponentProps<'div'> & {
  /** Font size, in rem. */
  fontSize?: number
  /** Colour of the letters, under the dots. Defaults to the theme's primary. */
  fill?: string
  /** Colour of the halftone dots and of the inner shadow. Defaults to the theme's highlight. */
  dots?: string
  /** Colour of the outline and of the hard shadow. Defaults to the theme's foreground. */
  outline?: string
}

/** A short word in comic-book lettering: halftone fill, thick outline, hard shadow. */
export function ComicText({
  fontSize = 5,
  fill = 'var(--primary)',
  dots = 'var(--highlight)',
  outline = 'var(--foreground)',
  className,
  style,
  children,
  ...props
}: ComicTextProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={comicTextStyles({ className })}
        style={
          {
            fontSize: `${fontSize}rem`,
            '--kerf-fill': fill,
            '--kerf-dots': dots,
            '--kerf-outline': outline,
            ...style,
          } as CSSProperties
        }
        {...props}
      >
        {children}
      </div>
    </>
  )
}
