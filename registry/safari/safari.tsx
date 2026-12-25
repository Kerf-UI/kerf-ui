// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { icons, RATIO, safariStyles, type IconName } from './safari.styles'

export type SafariProps = ComponentProps<'div'> & {
  /** Address shown in the address bar. */
  url?: string
  /** `simple` keeps only the traffic lights and the address bar. */
  mode?: 'default' | 'simple'
  /** Image shown in the window. Ignored when `videoSrc` or children are given. */
  src?: string
  /** Looping, muted video shown in the window. */
  videoSrc?: string
}

function Icon({ name, className }: { name: IconName; className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

/**
 * A browser window drawn in HTML and coloured by the theme, so the address bar
 * stays sharp at any size. The page is the children, an image or a video.
 */
export function Safari({
  url = 'kerfui.com',
  mode = 'default',
  src,
  videoSrc,
  className,
  style,
  children,
  ...props
}: SafariProps) {
  const s = safariStyles()
  const full = mode === 'default'
  return (
    <div
      className={s.root({ class: className })}
      style={{ aspectRatio: RATIO, ...style }}
      {...props}
    >
      <div className={s.window()}>
        <div className={s.toolbar()}>
          <div className={s.group()} aria-hidden="true">
            <span className={s.dots()}>
              <i className={s.dot()} />
              <i className={s.dot()} />
              <i className={s.dot()} />
            </span>
            {full && (
              <>
                <Icon name="sidebar" className={s.icon()} />
                <Icon name="back" className={s.icon()} />
                <Icon name="forward" className={s.icon()} />
              </>
            )}
          </div>
          <div className={s.pill()}>
            <Icon name="lock" className={s.pillIcon()} />
            <span className={s.url()}>{url}</span>
            {full && <Icon name="reload" className={s.pillReload()} />}
          </div>
          {full && (
            <div className={s.groupEnd()} aria-hidden="true">
              <Icon name="share" className={s.icon()} />
              <Icon name="plus" className={s.icon()} />
              <Icon name="tabs" className={s.icon()} />
            </div>
          )}
        </div>
        <div className={s.screen()}>
          {children ??
            (videoSrc ? (
              <video
                className={s.media()}
                src={videoSrc}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
              />
            ) : src ? (
              <img className={s.media()} src={src} alt="" loading="lazy" decoding="async" />
            ) : null)}
        </div>
      </div>
    </div>
  )
}
