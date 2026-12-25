'use client'
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react'
import { createLikeBurst, firstState, HEART } from './like-burst.core'
import { likeBurstStyles, stylesheet } from './like-burst.styles'

export type LikeBurstProps = Omit<ComponentProps<'button'>, 'onChange' | 'children'> & {
  /** Likes from everyone else. */
  count?: number
  /** Whether you already like it. */
  defaultLiked?: boolean
  /** The heart and spark colour, any CSS colour. */
  tone?: string
  /** What the button does, said by screen readers. */
  label?: string
  /** Called with true or false on every press. */
  onChange?: (liked: boolean) => void
  /** Likes and unlikes itself, silently, while nobody is on it. */
  autoplay?: boolean
  /** A soft pop on like, a quiet tick on unlike. */
  sound?: boolean
}

/** A like button with a count: the heart pops, sparks fly and the count rolls like an odometer. */
export function LikeBurst({
  count = 1289,
  defaultLiked = false,
  tone = 'var(--primary)',
  label = 'Like',
  onChange,
  autoplay = true,
  sound = true,
  className,
  style,
  ...props
}: LikeBurstProps) {
  const root = useRef<HTMLButtonElement>(null)
  const like = useRef<ReturnType<typeof createLikeBurst>>(null)
  const options = { count, defaultLiked, label, onChange, autoplay, sound }
  // The markup only describes the first state; the controller owns it from then on.
  const [first] = useState(() => firstState(count, defaultLiked, label))

  useEffect(() => {
    const instance = createLikeBurst(root.current!, options)
    like.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => like.current?.update(options))

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <button
        ref={root}
        type="button"
        className={likeBurstStyles({ className })}
        data-liked={first.liked}
        aria-pressed={first.liked}
        aria-label={first.name}
        style={{ '--lkb-tone': tone, ...style } as CSSProperties}
        {...props}
      >
        <span className="kerf-lkb-icon" aria-hidden="true">
          <span className="kerf-lkb-heart">
            <svg width="24" height="24" viewBox="0 0 24 24">
              <path className="kerf-lkb-line" d={HEART} />
              <path className="kerf-lkb-fill" d={HEART} />
            </svg>
          </span>
        </span>
        <span className="kerf-lkb-count" aria-hidden="true">
          {first.text}
        </span>
      </button>
    </>
  )
}
