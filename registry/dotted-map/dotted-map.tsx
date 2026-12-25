// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useMemo, type ComponentProps } from 'react'
import { buildDottedMap, type DottedMapMarker } from './dotted-map.core'
import { dottedMapStyles, stylesheet } from './dotted-map.styles'

export type { DottedMapMarker } from './dotted-map.core'

export type DottedMapProps = Omit<ComponentProps<'svg'>, 'children'> & {
  /** Width of the map grid. The SVG itself scales to its parent. */
  width?: number
  /** Height of the map grid. Keep it half the width for the world. */
  height?: number
  /** Number of sampled dots. More is denser. */
  mapSamples?: number
  /** Places to mark, by latitude and longitude. */
  markers?: DottedMapMarker[]
  /** Colour of the dots. Any CSS colour, theme variables included. */
  dotColor?: string
  /** Colour of the markers and their pulse. */
  markerColor?: string
  dotRadius?: number
  /** Shift every other row by half a step, for a honeycomb look. */
  stagger?: boolean
  /** Pulse every marker. A marker's own `pulse` wins. */
  pulse?: boolean
}

const noMarkers: DottedMapMarker[] = []

/** The world in dots, with markers that can pulse and carry a label. Pure SVG and CSS. */
export function DottedMap({
  width = 150,
  height = 75,
  mapSamples = 5000,
  markers = noMarkers,
  dotColor = 'currentColor',
  markerColor = 'var(--primary)',
  dotRadius = 0.28,
  stagger = true,
  pulse = false,
  className,
  ...props
}: DottedMapProps) {
  const map = useMemo(
    () => buildDottedMap({ width, height, mapSamples, dotRadius, stagger, pulse, markers }),
    [width, height, mapSamples, dotRadius, stagger, pulse, markers],
  )
  const { root, ring, pill, label } = dottedMapStyles()

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={root({ className })}
        role="img"
        aria-hidden={props['aria-label'] ? undefined : true}
        {...props}
      >
        <path
          d={map.dots}
          stroke={dotColor}
          strokeWidth={dotRadius * 2}
          strokeLinecap="round"
          fill="none"
        />
        {map.markers.map((m, i) => (
          <g key={i}>
            {m.pulse ? (
              <g pointerEvents="none" fill="none" stroke={markerColor} strokeWidth={0.3}>
                <circle className={ring()} cx={m.x} cy={m.y} r={m.r} />
                <circle className={ring()} data-late="" cx={m.x} cy={m.y} r={m.r} />
              </g>
            ) : null}
            <circle cx={m.x} cy={m.y} r={m.r} fill={markerColor} />
            {m.pill ? (
              <g pointerEvents="none">
                <rect
                  className={pill()}
                  x={m.pill.x}
                  y={m.pill.y}
                  width={m.pill.width}
                  height={m.pill.height}
                  rx={m.pill.height / 2}
                  strokeWidth={0.2}
                />
                <text
                  className={label()}
                  x={m.pill.textX}
                  y={m.y}
                  fontSize={m.pill.fontSize}
                  dominantBaseline="central"
                >
                  {m.label}
                </text>
              </g>
            ) : null}
          </g>
        ))}
      </svg>
    </>
  )
}
