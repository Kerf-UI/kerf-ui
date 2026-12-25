// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { dockStyles } from './dock.styles'

export type DockIconProps = (
  (ComponentProps<'a'> & { href: string }) | (ComponentProps<'button'> & { href?: undefined })
) & {
  /** The name of the icon: read by screen readers and shown above the icon on hover or focus. */
  label: string
  /** Use the flat look of a dock with `disableMagnification`: a background on hover. */
  flat?: boolean
}

/** One icon of a `Dock`. A link when it has an `href`, a button otherwise. */
export function DockIcon({ label, flat = false, className, children, ...props }: DockIconProps) {
  const { icon, glyph, label: labelClass } = dockStyles({ flat })
  const content = (
    <>
      <span className={glyph()}>{children}</span>
      <span aria-hidden="true" className={labelClass()}>
        {label}
      </span>
    </>
  )

  return props.href === undefined ? (
    <button
      type="button"
      aria-label={label}
      data-dock-item=""
      className={icon({ className })}
      {...(props as ComponentProps<'button'>)}
    >
      {content}
    </button>
  ) : (
    <a
      aria-label={label}
      data-dock-item=""
      className={icon({ className })}
      {...(props as ComponentProps<'a'>)}
    >
      {content}
    </a>
  )
}
