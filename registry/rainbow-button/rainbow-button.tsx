// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { rainbowButtonStyles, stylesheet } from './rainbow-button.styles'

export type RainbowButtonProps = ComponentProps<'button'> & {
  /** "default" is a primary pill, "outline" a neutral one. */
  variant?: 'default' | 'outline'
  /** Height and padding. "icon" is a square. */
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

/** A pill with a rainbow edge and glow that slide sideways. CSS only: nothing runs on each frame. */
export function RainbowButton({ variant, size, className, ...props }: RainbowButtonProps) {
  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        type="button"
        className={rainbowButtonStyles({ variant, size, className })}
        {...props}
      />
    </>
  )
}
