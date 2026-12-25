'use client'
import { useEffect, useRef, type ComponentProps, type CSSProperties } from 'react'
import { ARROW, createActionTiles, splitNote, type TileId } from './action-tiles.core'
import { actionTilesStyles, stylesheet } from './action-tiles.styles'

export type ActionTilesProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The left tile's word. */
  request?: string
  /** The right tile's word. */
  withdraw?: string
  /** What the left tile says once pressed. The part before the first space is set in colour. */
  requestNote?: string
  /** What the right tile says once pressed. */
  withdrawNote?: string
  /** Colour of the amount in the note, any CSS colour. */
  tone?: string
  /** The tiles' corner radius, in pixels. */
  radius?: number
  /** Called with "request" or "withdraw" on a real press. */
  onAction?: (which: TileId) => void
  /** A soft tap and a short rising or falling note. */
  sound?: boolean
  /** An arrow plays by itself, silently, while nobody is on it. */
  autoplay?: boolean
}

/** The two big actions of a money app as two big tiles: press one and its arrow flies off and back. */
export function ActionTiles({
  request = 'Request',
  withdraw = 'Withdraw',
  requestNote = '€640 link copied',
  withdrawNote = '€1,200 on its way',
  tone = 'var(--primary)',
  radius = 42,
  onAction,
  sound = true,
  autoplay = true,
  className,
  style,
  ...props
}: ActionTilesProps) {
  const root = useRef<HTMLDivElement>(null)
  const tiles = useRef<ReturnType<typeof createActionTiles>>(null)
  const options = { onAction, sound, autoplay }

  useEffect(() => {
    const instance = createActionTiles(root.current!, options)
    tiles.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => tiles.current?.update(options))

  const list: { id: TileId; label: string; note: string }[] = [
    { id: 'request', label: request, note: requestNote },
    { id: 'withdraw', label: withdraw, note: withdrawNote },
  ]

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <div
        ref={root}
        className={actionTilesStyles({ className })}
        data-live="true"
        style={{ '--at-tone': tone, '--at-radius': `${radius}px`, ...style } as CSSProperties}
        {...props}
      >
        {list.map(({ id, label, note }) => {
          const { lead, rest } = splitNote(note)
          return (
            <button
              key={id}
              type="button"
              className="kerf-at-tile"
              data-tile={id}
              data-done="false"
              data-dip="false"
            >
              <span className="kerf-at-tile-in">
                <span className="kerf-at-arrow" aria-hidden="true">
                  <svg data-way={id} viewBox="0 0 24 24" width="30" height="30">
                    <path d={ARROW[id]} />
                  </svg>
                </span>
                <span className="kerf-at-tile-label">{label}</span>
                <span className="kerf-at-tile-note" role="status">
                  <span>
                    <b>{lead}</b>
                    {rest}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
