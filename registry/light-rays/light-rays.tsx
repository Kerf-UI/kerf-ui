// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { createRays, rayVars } from './light-rays.core'
import { GLOW_LEFT, GLOW_RIGHT, lightRaysStyles, stylesheet } from './light-rays.styles'

export type LightRaysProps = Omit<ComponentProps<'div'>, 'color'> & {
  /** Number of rays. Also seeds their layout, so the same count always looks the same. */
  count?: number
  /** Colour of the rays and glows. Any CSS colour, theme variables included. */
  color?: string
  /** Blur of each ray, in pixels. */
  blur?: number
  /** Seconds for one cycle of the rays. */
  speed?: number
  /** Height of a ray, as any CSS length. */
  length?: string
}

/** Soft rays of light shining down from above. One CSS animation, no JavaScript at runtime. */
export function LightRays({
  count = 7,
  color = 'color-mix(in srgb, var(--highlight) 20%, transparent)',
  blur = 36,
  speed = 14,
  length = '70vh',
  className,
  style,
  ...props
}: LightRaysProps) {
  const { root, inner, glow, ray } = lightRaysStyles()
  const rays = createRays(count, Math.max(speed, 0.1))
  const vars = {
    '--light-rays-color': color,
    '--light-rays-blur': `${blur}px`,
    '--light-rays-length': length,
  }

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        className={root({ className })}
        style={{ ...vars, ...style } as CSSProperties}
        {...props}
      >
        <div className={inner()}>
          <div aria-hidden className={glow()} style={{ background: GLOW_LEFT }} />
          <div aria-hidden className={glow()} style={{ background: GLOW_RIGHT }} />
          {rays.map((r, i) => (
            <div key={i} className={ray()} style={cssVars(rayVars(r))} />
          ))}
        </div>
      </div>
    </>
  )
}

/** Turns `--a:1;--b:2` into a React style object. */
function cssVars(declarations: string) {
  return Object.fromEntries(declarations.split(';').map((d) => d.split(':'))) as CSSProperties
}
