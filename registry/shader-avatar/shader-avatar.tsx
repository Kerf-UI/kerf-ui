'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createShaderAvatar, initials, type ShaderAvatarPalette } from './shader-avatar.core'
import { shaderAvatarStyles } from './shader-avatar.styles'

export type ShaderAvatarProps = Omit<ComponentProps<'div'>, 'children'> & {
  name?: string
  /** Line under the name; empty hides it. */
  role?: string
  /** Seeds the colours. Defaults to the name, so each person keeps their own orb. */
  seed?: string
  /** `seed` (default) draws muted colours from the seed; `kerf` is the theme's red and warm neutrals. */
  palette?: ShaderAvatarPalette
  /** Diameter in px. */
  size?: number
  /** Show the name and role under the orb. */
  caption?: boolean
}

/** An avatar orb of slowly swirling, muted gradient seeded from the person's name, with their initials on top. */
export function ShaderAvatar({
  name = 'Your Name',
  role = 'Product designer, Lisbon',
  seed,
  palette = 'seed',
  size = 112,
  caption = true,
  className,
  ...props
}: ShaderAvatarProps) {
  const orb = useRef<HTMLDivElement>(null)
  const avatar = useRef<ReturnType<typeof createShaderAvatar>>(null)
  const key = seed ?? name
  const styles = shaderAvatarStyles()

  useEffect(() => {
    const instance = createShaderAvatar(orb.current!, { seed: key, palette })
    avatar.current = instance
    return () => instance.destroy()
    // why: the orb is created once; a new seed or palette goes through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => avatar.current?.update({ seed: key, palette }), [key, palette])

  return (
    <div data-slot="shader-avatar" className={styles.root({ className })} {...props}>
      <div
        ref={orb}
        role="img"
        aria-label={name}
        className={styles.orb()}
        style={{ width: size, height: size }}
      >
        <span
          aria-hidden="true"
          className={styles.initials()}
          style={{ fontSize: Math.round(size * 0.32) }}
        >
          {initials(name)}
        </span>
      </div>
      {caption && (
        <div className={styles.name()}>
          {name}
          {role && <span className={styles.role()}>{role}</span>}
        </div>
      )}
    </div>
  )
}
