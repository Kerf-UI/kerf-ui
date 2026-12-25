<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createSawCut } from './saw-cut.core'
  import { arrows, sawCutStyles } from './saw-cut.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** What shows on the left of the cut. */
    before: Snippet
    /** What shows on the right of the cut. */
    after: Snippet
    /** Where the blade starts, from 0 to 100. */
    defaultPosition?: number
    /** How far the blade goes to the left, from 0 to 100. */
    min?: number
    /** How far the blade goes to the right, from 0 to 100. */
    max?: number
    /** Lean of the cut, in degrees from the vertical. */
    angle?: number
    /** Width of the blade, in pixels. */
    gap?: number
    /** Where the grip sits along the blade, from 0 (top) to 100 (bottom). */
    gripPosition?: number
    /** Press a control on one side and its twin on the other side is pressed too. */
    mirror?: boolean
    /** Slide a little, once, when it first comes into view. */
    hint?: boolean
    /** Called with the position (0 to 100) the visitor picks. */
    onPositionChange?: (position: number) => void
    /** The accessible name of the blade, which is a slider. */
    sliderLabel?: string
    class?: string
  }

  let {
    before,
    after,
    defaultPosition = 50,
    min = 0,
    max = 100,
    angle = 12.5,
    gap = 10,
    gripPosition = 50,
    mirror = false,
    hint = true,
    onPositionChange,
    sliderLabel = 'Position of the cut',
    class: className,
    style = '',
    ...rest
  }: Props = $props()

  const styles = sawCutStyles()

  let root: HTMLDivElement | undefined
  let instance: ReturnType<typeof createSawCut> | undefined
  const options = $derived({
    defaultPosition,
    min,
    max,
    angle,
    mirror,
    hint,
    onChange: onPositionChange,
  })

  onMount(() => {
    instance = createSawCut(root!, options)
    return () => instance?.destroy()
  })
  $effect(() => instance?.update(options))
</script>

<div
  bind:this={root}
  class={styles.root({ class: className })}
  style="--sc-pos:{defaultPosition}%;--sc-angle:{angle}deg;--sc-gap:{gap}px;--sc-grip:{gripPosition}%;{style}"
  {...rest}
>
  <div data-sc-side="after" class={styles.after()}>{@render after()}</div>
  <div data-sc-side="before" class={styles.before()}>{@render before()}</div>
  <div
    data-sc-handle=""
    role="slider"
    tabindex="0"
    aria-label={sliderLabel}
    aria-orientation="horizontal"
    aria-valuemin={min}
    aria-valuemax={max}
    aria-valuenow={defaultPosition}
    class={styles.handle()}
  >
    <span class={styles.blade()} aria-hidden="true"></span>
    <span class={styles.grip()} aria-hidden="true">
      <svg
        class={styles.arrows()}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d={arrows} />
      </svg>
    </span>
  </div>
</div>
