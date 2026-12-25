'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createVideoText } from './video-text.core'
import { stylesheet, videoTextStyles } from './video-text.styles'

export type VideoTextProps = ComponentProps<'div'> & {
  /** One or more video URLs. Without it, a gradient of the theme colours drifts behind the text. */
  src?: string | string[]
  /** Image shown until the video plays, and kept for visitors who ask for reduced motion. */
  poster?: string
}

/**
 * A video seen through the letters of a word. The text is cut in the element's own font
 * and fills the box. Plays only while on screen, and not at all under reduced motion.
 */
export function VideoText({ src, poster, className, children, ...props }: VideoTextProps) {
  const root = useRef<HTMLDivElement>(null)
  const { root: rootClass, mask, media } = videoTextStyles()
  const sources = src === undefined ? [] : [src].flat()

  useEffect(() => {
    const instance = createVideoText(root.current!)
    return () => instance.destroy()
  }, [])

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div ref={root} className={rootClass({ className })} {...props}>
        <div data-video-text-mask="" aria-hidden="true" className={mask()}>
          {sources.length ? (
            <video className={media()} poster={poster} muted loop playsInline preload="auto">
              {sources.map((url) => (
                <source key={url} src={url} />
              ))}
            </video>
          ) : (
            <div className={media({ className: 'kerf-video-text-flow' })} />
          )}
        </div>
        <span data-video-text-label="" className="sr-only">
          {children}
        </span>
      </div>
    </>
  )
}
