// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { androidStyles, frame, RATIO, screenBox, VIEWBOX } from './android.styles'

export type AndroidProps = ComponentProps<'div'> & {
  /** Image shown on the screen. Ignored when `videoSrc` or children are given. */
  src?: string
  /** Looping, muted video shown on the screen. */
  videoSrc?: string
}

/**
 * A phone frame drawn in SVG, coloured by the theme. The screen takes children
 * (anything you can draw with Kerf components), an image or a video.
 */
export function Android({ src, videoSrc, className, style, children, ...props }: AndroidProps) {
  const s = androidStyles()
  return (
    <div
      className={s.root({ class: className })}
      style={{ aspectRatio: RATIO, ...style }}
      {...props}
    >
      <div className={s.screen()} style={screenBox}>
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
      <svg className={s.svg()} viewBox={VIEWBOX} fill="none" aria-hidden="true">
        <path d={frame.edge.d} className={frame.edge.class} fillRule="evenodd" />
        {frame.buttons.map((d) => (
          <path key={d} d={d} className={s.buttons()} />
        ))}
        <path d={frame.bezel.d} className={frame.bezel.class} fillRule="evenodd" />
        <circle {...frame.camera} className={s.camera()} />
        <circle {...frame.lens} className={s.lens()} />
      </svg>
    </div>
  )
}
