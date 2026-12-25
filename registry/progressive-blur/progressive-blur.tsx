// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps } from 'react'
import { blurLayers, progressiveBlurStyles, type Edge } from './progressive-blur.styles'

export type ProgressiveBlurProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Which edge of the parent gets the blur. */
  position?: Edge | 'both'
  /** Height of each blurred band: any CSS length. */
  height?: string
  /** Blur radius of each layer, in pixels, from the clearest to the blurriest. */
  blurLevels?: number[]
}

/**
 * A blur that fades in toward an edge, to hide the end of a scrolling list or sit under
 * text over an image. Put it in a `relative` parent, above the content. It never takes clicks.
 */
export function ProgressiveBlur({
  position = 'bottom',
  height = '30%',
  blurLevels = [1, 2, 4, 8, 16, 32],
  className,
  ...props
}: ProgressiveBlurProps) {
  const edges: Edge[] = position === 'both' ? ['top', 'bottom'] : [position]
  const levels = blurLevels.length > 1 ? blurLevels : [0, ...blurLevels]

  return (
    <>
      {edges.map((edge) => {
        const styles = progressiveBlurStyles({ edge })
        return (
          <div
            key={edge}
            aria-hidden="true"
            className={styles.root({ className })}
            style={{ height }}
            {...props}
          >
            {blurLayers(levels, edge).map((layer, i) => (
              <div
                key={i}
                className={styles.layer()}
                style={{
                  inset: layer.inset,
                  backdropFilter: layer.blur,
                  WebkitBackdropFilter: layer.blur,
                  maskImage: layer.mask,
                  WebkitMaskImage: layer.mask,
                }}
              />
            ))}
          </div>
        )
      })}
    </>
  )
}
