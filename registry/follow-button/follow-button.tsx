'use client'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { createFollowButton, type FollowButtonOptions } from './follow-button.core'
import { followButtonStyles, stylesheet } from './follow-button.styles'

export type FollowButtonProps = Omit<ComponentProps<'div'>, 'children' | 'onChange'> &
  Partial<FollowButtonOptions> & {
    /** A picture for the small avatar at the start. */
    avatar?: string
    /** Initials shown when there is no picture. */
    initials?: string
    size?: 'md' | 'sm'
  }

/**
 * A follow button that changes shape with the relationship: "Follow" with a plus,
 * then a quieter outlined "Following", which becomes "Unfollow" when you reach for it.
 */
export function FollowButton({
  following,
  defaultFollowing = false,
  onFollowingChange,
  label = 'Follow',
  followingLabel = 'Following',
  unfollowLabel = 'Unfollow',
  name,
  count,
  avatar,
  initials,
  size = 'md',
  className,
  ...props
}: FollowButtonProps) {
  const root = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof createFollowButton>>(null)
  const options = {
    following,
    defaultFollowing,
    onFollowingChange,
    label,
    followingLabel,
    unfollowLabel,
    name,
    count,
  }
  // why: only the first paint is rendered here; the engine owns the rest afterwards.
  const [first] = useState(() => following ?? defaultFollowing)
  const hasAvatar = Boolean(avatar || initials)

  useEffect(() => {
    const instance = createFollowButton(root.current!, options)
    engine.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => engine.current?.update(options))

  const total = (count ?? 0) + (first ? 1 : 0)

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={followButtonStyles({ className })} data-size={size} {...props}>
        <button
          type="button"
          className="kerf-fb-btn"
          data-look={first ? 'following' : 'idle'}
          data-avatar={hasAvatar ? '' : undefined}
          aria-label={
            first
              ? `${followingLabel}${name ? ` ${name}` : ''}`
              : `${label}${name ? ` ${name}` : ''}`
          }
        >
          {hasAvatar && (
            <span className="kerf-fb-av" aria-hidden="true">
              {avatar ? <img src={avatar} alt="" /> : initials}
              <i className="kerf-fb-badge">
                <svg viewBox="0 0 12 12">
                  <path d="m2.6 6.3 2.3 2.3 4.5-5" pathLength={1} />
                </svg>
              </i>
            </span>
          )}
          <span className="kerf-fb-ico" aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <g className="kerf-fb-spin">
                <circle cx="10" cy="10" r="7.5" pathLength={100} className="kerf-fb-ring" />
              </g>
              <g className="kerf-fb-plus">
                <path d="M10 4.5v11M4.5 10h11" />
              </g>
              <path d="m5 10.4 3.2 3.2 6.8-7.2" pathLength={1} className="kerf-fb-check" />
              <path d="M6 6l8 8M14 6l-8 8" pathLength={1} className="kerf-fb-x" />
              <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength={1} className="kerf-fb-retry" />
              <path d="M15.2 4.6v3.2H12" pathLength={1} className="kerf-fb-retry kerf-fb-retry-h" />
            </svg>
          </span>
          <span className="kerf-fb-text">{first ? followingLabel : label}</span>
        </button>
        {count !== undefined && (
          <p className="kerf-fb-hint" aria-hidden="true">
            <span className="kerf-fb-roll">
              <span className="kerf-fb-num">{total.toLocaleString('en')}</span>
            </span>
            <span className="kerf-fb-unit">{total === 1 ? 'follower' : 'followers'}</span>
          </p>
        )}
        <span className="kerf-fb-sr" aria-live="polite" />
      </div>
    </>
  )
}
