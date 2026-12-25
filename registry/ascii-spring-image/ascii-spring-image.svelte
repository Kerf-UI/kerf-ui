<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createAsciiSpringImage, type AsciiSpringImageOptions } from './ascii-spring-image.core'
  import { asciiSpringImageStyles } from './ascii-spring-image.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<AsciiSpringImageOptions> & {
      /** CSS aspect ratio of the box. */
      aspectRatio?: string
      class?: string
    }

  let {
    src,
    alt = 'A ringed planet rising over a dark hill line, drawn in characters',
    ramp = ' .:-=+*#%@',
    cellSize = 12,
    color = 'mono',
    ripple = true,
    aspectRatio = '4 / 3',
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let instance: ReturnType<typeof createAsciiSpringImage> | undefined
  const options = $derived({ src, alt, ramp, cellSize, color, ripple })

  onMount(() => {
    instance = createAsciiSpringImage(root!, options)
    return () => instance?.destroy()
  })

  $effect(() => instance?.update(options))
</script>

<div
  bind:this={root}
  class={asciiSpringImageStyles({ class: className })}
  style:aspect-ratio={aspectRatio}
  {style}
  {...rest}
></div>
