<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createAscii, type AsciiOptions } from './ascii.core'
  import { asciiStyles } from './ascii.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    AsciiOptions & {
      /** Describes the picture; leave it out when the image is decoration. */
      alt?: string
      class?: string
    }

  let {
    src,
    alt,
    cell,
    ramp,
    speed,
    exposure,
    ink,
    paper,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let ascii: ReturnType<typeof createAscii> | undefined
  const options = $derived<AsciiOptions>({ src, cell, ramp, speed, exposure, ink, paper })

  onMount(() => {
    ascii = createAscii(root!, options)
    return () => ascii?.destroy()
  })

  $effect(() => ascii?.update(options))
</script>

<div
  bind:this={root}
  data-slot="ascii"
  role={alt ? 'img' : undefined}
  aria-label={alt || undefined}
  class={asciiStyles().root({ class: className })}
  {...rest}
></div>
