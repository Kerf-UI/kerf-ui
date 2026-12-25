'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createGlobeScene, defaultMarkers, type GlobeOptions } from './globe.core'
import { globeStyles } from './globe.styles'

export type { GlobeArc, GlobeLocation, GlobeMarker } from './globe.core'
export type GlobeProps = Omit<ComponentProps<'div'>, 'children'> & Partial<GlobeOptions>

const noArcs: GlobeOptions['arcs'] = []

/** A dotted globe that turns by itself and can be spun with a drag. Pauses off screen. */
export function Globe({
  markers = defaultMarkers,
  arcs = noArcs,
  baseColor = 'var(--muted)',
  mapColor = 'var(--muted-foreground)',
  markerColor = 'var(--foreground)',
  arcColor = 'var(--primary)',
  speed = 0.18,
  theta = 0.3,
  mapSamples = 16000,
  draggable = true,
  className,
  ...props
}: GlobeProps) {
  const root = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createGlobeScene>>(null)
  const options = {
    markers,
    arcs,
    baseColor,
    mapColor,
    markerColor,
    arcColor,
    speed,
    theta,
    mapSamples,
    draggable,
  }

  useEffect(() => {
    const instance = createGlobeScene(root.current!, options)
    scene.current = instance
    return () => instance.destroy()
    // why: the globe is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => scene.current?.update(options))

  return <div ref={root} className={globeStyles({ className })} {...props} />
}
