// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import type { ComponentProps, CSSProperties } from 'react'
import { sides, stylesheet, warpBackgroundStyles, warpBeams } from './warp-background.styles'

export type WarpBackgroundProps = ComponentProps<'div'> & {
  /** Distance of the viewer from the tunnel, in pixels. Lower is more dramatic. */
  perspective?: number
  /** Beams on each of the four sides. */
  beamsPerSide?: number
  /** Width of a beam and of a grid square, as a percentage of the side. */
  beamSize?: number
  /** Longest wait before a beam first appears, in seconds. */
  beamDelayMax?: number
  /** Shortest wait before a beam first appears, in seconds. */
  beamDelayMin?: number
  /** Time a beam takes to cross, in seconds. */
  beamDuration?: number
  /** Colour of the grid lines. */
  gridColor?: string
  /** Colours the beams are drawn in. Each beam picks one. */
  beamColors?: string[]
}

/** Content in front of a grid tunnel that beams of light fly through. Pure CSS: nothing runs in JavaScript. */
export function WarpBackground({
  children,
  perspective = 100,
  beamsPerSide = 3,
  beamSize = 5,
  beamDelayMax = 3,
  beamDelayMin = 0,
  beamDuration = 3,
  gridColor = 'var(--border)',
  beamColors = ['var(--primary)', 'var(--highlight)'],
  className,
  ...props
}: WarpBackgroundProps) {
  const { root, content } = warpBackgroundStyles()
  const beams = warpBeams({ beamsPerSide, beamSize, beamDelayMin, beamDelayMax, beamColors })

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div className={root({ className })} {...props}>
        <div
          aria-hidden="true"
          className="kerf-warp"
          style={
            {
              '--perspective': `${perspective}px`,
              '--grid-color': gridColor,
              '--size': beamSize / 100,
            } as CSSProperties
          }
        >
          {sides.map((side) => (
            <div key={side} className={`kerf-warp-face kerf-warp-${side}`}>
              {beams[side].map((beam, i) => (
                <div
                  key={i}
                  className="kerf-warp-beam"
                  style={
                    {
                      '--index': beam.index,
                      '--color': beam.color,
                      '--length': beam.length,
                      '--delay': `${beam.delay}s`,
                      '--duration': `${beamDuration}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          ))}
        </div>
        <div className={content()}>{children}</div>
      </div>
    </>
  )
}
