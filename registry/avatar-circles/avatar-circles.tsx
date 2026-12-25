// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import {
  avatarCirclesStyles,
  initialsOf,
  toneFor,
  type AvatarCircle,
  type AvatarCirclesSize,
} from './avatar-circles.styles'

export type { AvatarCircle, AvatarCirclesSize } from './avatar-circles.styles'

export type AvatarCirclesProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The people to show, in order. */
  avatars: AvatarCircle[]
  /** How many more people there are. Shown as a "+N" circle at the end. */
  extra?: number
  size?: AvatarCirclesSize
}

/** A row of overlapping avatars, with initials on theme colours when there is no picture. */
export function AvatarCircles({
  avatars,
  extra = 0,
  size = 'md',
  className,
  ...props
}: AvatarCirclesProps) {
  const styles = avatarCirclesStyles({ size })

  return (
    <div className={styles.root({ className })} role="group" {...props}>
      {avatars.map((person, i) => {
        const avatar = (
          <span
            className={styles.avatar({ tone: toneFor(i) })}
            {...(person.href ? {} : { role: 'img', 'aria-label': person.name })}
          >
            {person.src ? (
              <img
                className={styles.image()}
                src={person.src}
                alt={person.name}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span aria-hidden="true">{initialsOf(person.name)}</span>
            )}
          </span>
        )
        return person.href ? (
          <a
            key={`${person.name}-${i}`}
            className={styles.link()}
            href={person.href}
            aria-label={person.name}
          >
            {avatar}
          </a>
        ) : (
          <span key={`${person.name}-${i}`}>{avatar}</span>
        )
      })}
      {extra > 0 ? (
        <span
          className={styles.avatar({ class: styles.more() })}
          role="img"
          aria-label={`${extra} more`}
        >
          <span aria-hidden="true">+{extra}</span>
        </span>
      ) : null}
    </div>
  )
}
