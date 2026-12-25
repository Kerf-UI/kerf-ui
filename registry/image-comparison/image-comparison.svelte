<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createImageComparison, type ImageComparisonMode } from './image-comparison.core'
  import { icons, imageComparisonStyles } from './image-comparison.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** What shows on the left of the divider: an image, or any block. */
    before: Snippet
    /** What shows on the right of the divider. */
    after: Snippet
    /** `drag`: press and drag. `hover`: the divider follows the mouse (touch still drags). */
    mode?: ImageComparisonMode
    /** Let the divider overshoot and settle like a spring. */
    spring?: boolean
    /** Where the divider starts, from 0 to 100. */
    defaultPosition?: number
    /** Called with the position (0 to 100) the visitor picks. */
    onPositionChange?: (position: number) => void
    /** Corner tags for the two sides, such as ['Before', 'After']. */
    labels?: [string, string]
    /** The accessible name of the slider. */
    sliderLabel?: string
    class?: string
  }

  let {
    before,
    after,
    mode = 'drag',
    spring = false,
    defaultPosition = 50,
    onPositionChange,
    labels,
    sliderLabel = 'Comparison position',
    class: className,
    ...rest
  }: Props = $props()

  const styles = imageComparisonStyles()

  let root: HTMLDivElement | undefined
  let instance: ReturnType<typeof createImageComparison> | undefined
  const options = $derived({ mode, spring, defaultPosition, onChange: onPositionChange })

  onMount(() => {
    instance = createImageComparison(root!, options)
    return () => instance?.destroy()
  })
  $effect(() => instance?.update(options))
</script>

<div bind:this={root} class={styles.root({ class: className })} data-mode={mode} {...rest}>
  <div class={styles.after()}>{@render after()}</div>
  <div class={styles.before()}>{@render before()}</div>
  {#if labels}
    <span class={styles.label({ class: 'left-3' })}>{labels[0]}</span>
    <span class={styles.label({ class: 'right-3' })}>{labels[1]}</span>
  {/if}
  <div
    data-ic-handle=""
    role="slider"
    tabindex="0"
    aria-label={sliderLabel}
    aria-orientation="horizontal"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={defaultPosition}
    class={styles.handle()}
  >
    <span class={styles.line()} aria-hidden="true"></span>
    <span class={styles.grip()} aria-hidden="true">
      <svg
        class="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d={icons.left} />
        <path d={icons.right} />
      </svg>
    </span>
  </div>
</div>
