<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createIconCloud, type IconCloudItem } from './icon-cloud.core'
  import { glyphs } from './icon-cloud.icons'
  import { iconCloudStyles } from './icon-cloud.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** Inline SVG (drawn in `color`) or picture URLs, one per icon. Twenty line icons when left out. */
    items?: IconCloudItem[]
    /** Colour of the SVG icons. Any CSS colour, theme variables included. */
    color?: string
    /** Fill of the disc behind each icon. */
    tileColor?: string
    /** Outline of the disc. */
    borderColor?: string
    /** Width of one icon in pixels. Follows the size of the cloud when left out. */
    iconSize?: number
    /** Shows the pause button. */
    showControl?: boolean
    class?: string
  }

  let {
    items = glyphs,
    color = 'var(--foreground)',
    tileColor = 'var(--card)',
    borderColor = 'var(--border)',
    iconSize,
    showControl = true,
    class: className,
    ...rest
  }: Props = $props()

  const styles = iconCloudStyles()
  let root = $state<HTMLDivElement>()
  let paused = $state(false)
  let cloud: ReturnType<typeof createIconCloud> | undefined
  const options = $derived({
    items,
    color,
    tileColor,
    borderColor,
    iconSize,
    paused,
    onPausedChange: (value: boolean) => (paused = value),
  })

  onMount(() => {
    cloud = createIconCloud(root!, options)
    return () => cloud?.destroy()
  })

  $effect(() => cloud?.update(options))
</script>

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  {#if showControl}
    <button
      type="button"
      class={styles.control()}
      aria-label={paused ? 'Play the animation' : 'Pause the animation'}
      aria-pressed={paused}
      onclick={() => (paused = !paused)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" class="size-4 fill-current">
        {#if paused}
          <path
            d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14Z"
          />
        {:else}
          <path
            d="M7 4h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 0h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
          />
        {/if}
      </svg>
    </button>
  {/if}
</div>
