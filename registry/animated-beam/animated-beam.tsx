'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useId, useRef, type ComponentProps, type RefObject } from 'react'
import { createAnimatedBeam } from './animated-beam.core'
import { animatedBeamStyles, beamStops } from './animated-beam.styles'

export type AnimatedBeamProps = Omit<ComponentProps<'svg'>, 'ref' | 'children' | 'fill'> & {
  /** The positioned element the beam is drawn in. Put the nodes and the beam inside it. */
  containerRef: RefObject<HTMLElement | null>
  /** Where the beam starts. */
  fromRef: RefObject<HTMLElement | null>
  /** Where the beam ends. */
  toRef: RefObject<HTMLElement | null>
  /** How far the path bows, in pixels. Positive bows downward, negative upward. */
  curvature?: number
  /** Travel from `toRef` to `fromRef` instead. */
  reverse?: boolean
  /** Colour of the resting line. */
  pathColor?: string
  /** Width of the line and the beam, in pixels. */
  pathWidth?: number
  /** Opacity of the resting line. */
  pathOpacity?: number
  /** Colour of the bright head of the beam. */
  gradientStartColor?: string
  /** Colour of the beam's tail. */
  gradientStopColor?: string
  /** Seconds before the first sweep. */
  delay?: number
  /** Seconds for one sweep. */
  duration?: number
  /** Seconds of rest between two sweeps. */
  repeatDelay?: number
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
}

/** A line between two elements with a beam of light travelling along it. */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  pathColor = 'var(--muted-foreground)',
  pathWidth = 2,
  pathOpacity = 0.25,
  gradientStartColor = 'var(--primary)',
  gradientStopColor = 'var(--highlight)',
  delay = 0,
  duration = 5,
  repeatDelay = 0,
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
  className,
  ...props
}: AnimatedBeamProps) {
  const id = `beam${useId().replace(/\W/g, '')}`
  const svg = useRef<SVGSVGElement>(null)
  const beam = useRef<ReturnType<typeof createAnimatedBeam>>(null)
  const { root, track, beam: beamClass } = animatedBeamStyles()
  const options = () => ({
    container: containerRef.current,
    from: fromRef.current,
    to: toRef.current,
    curvature,
    reverse,
    duration,
    delay,
    repeatDelay,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset,
  })

  useEffect(() => {
    const instance = createAnimatedBeam(svg.current!, options())
    beam.current = instance
    return () => instance.destroy()
    // why: the beam is created once; later changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => beam.current?.update(options()))

  const colors = { start: gradientStartColor, stop: gradientStopColor }

  return (
    <svg ref={svg} aria-hidden="true" className={root({ className })} {...props}>
      <path
        className={track()}
        style={{ stroke: pathColor, strokeOpacity: pathOpacity, strokeWidth: pathWidth }}
        strokeLinecap="round"
      />
      <path
        className={beamClass()}
        stroke={`url(#${id})`}
        strokeWidth={pathWidth}
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse">
          {beamStops.map((stop, i) => (
            <stop
              key={i}
              offset={stop.offset}
              style={{ stopColor: colors[stop.color], stopOpacity: stop.opacity }}
            />
          ))}
        </linearGradient>
      </defs>
    </svg>
  )
}
