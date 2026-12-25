<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { ARROW, createActionTiles, splitNote, type TileId } from './action-tiles.core'
  import { actionTilesStyles, stylesheet } from './action-tiles.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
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
    class?: string
  }

  let {
    request = 'Request',
    withdraw = 'Withdraw',
    requestNote = '€640 link copied',
    withdrawNote = '€1,200 on its way',
    tone = 'var(--primary)',
    radius = 42,
    onAction,
    sound = true,
    autoplay = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let tiles: ReturnType<typeof createActionTiles> | undefined
  const options = $derived({ onAction, sound, autoplay })
  const list = $derived([
    { id: 'request' as const, label: request, note: requestNote },
    { id: 'withdraw' as const, label: withdraw, note: withdrawNote },
  ])
  const vars = $derived(`--at-tone:${tone};--at-radius:${radius}px`)

  onMount(() => {
    tiles = createActionTiles(root!, options)
    return () => tiles?.destroy()
  })

  $effect(() => tiles?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={actionTilesStyles({ class: className })}
  data-live="true"
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  {#each list as { id, label, note } (id)}
    {@const { lead, rest: tail } = splitNote(note)}
    <button type="button" class="kerf-at-tile" data-tile={id} data-done="false" data-dip="false">
      <span class="kerf-at-tile-in">
        <span class="kerf-at-arrow" aria-hidden="true">
          <svg data-way={id} viewBox="0 0 24 24" width="30" height="30">
            <path d={ARROW[id]} />
          </svg>
        </span>
        <span class="kerf-at-tile-label">{label}</span>
        <span class="kerf-at-tile-note" role="status">
          <span><b>{lead}</b>{tail}</span>
        </span>
      </span>
    </button>
  {/each}
</div>
