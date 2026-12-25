'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createDitherLens, type DitherLensOptions } from './dither-lens.core'
import { ditherLensStyles } from './dither-lens.styles'

export type DitherLensProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<DitherLensOptions> & {
    /** CSS aspect ratio of the box. */
    aspectRatio?: string
  }

/** A picture dithered into a palette, with a round lens that shows the original under the pointer. */
export function DitherLens({
  src,
  alt = 'A valley at dusk with layered ridges and a low sun over a lake',
  palette,
  pixelSize = 3,
  algorithm = 'bayer',
  lens = true,
  lensRadius = 76,
  aspectRatio = '4 / 3',
  className,
  style,
  ...props
}: DitherLensProps) {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ReturnType<typeof createDitherLens>>(null)
  const options = { src, alt, palette, pixelSize, algorithm, lens, lensRadius }
  const styles = ditherLensStyles()

  useEffect(() => {
    const created = createDitherLens(root.current!, options)
    instance.current = created
    return () => created.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => instance.current?.update(options))

  return (
    <div
      ref={root}
      className={styles.root({ className })}
      style={{ aspectRatio, ...style }}
      {...props}
    >
      <canvas data-slot="canvas" className={styles.canvas()} />
      <span data-slot="lens" aria-hidden="true" className={styles.lens()}>
        <canvas data-slot="lens-image" className={styles.image()} />
        <span data-slot="ring" className={styles.ring()} />
      </span>
    </div>
  )
}
