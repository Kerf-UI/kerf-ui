<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createRippleImage, type RippleImageOptions } from './ripple-image.core'
  import { rippleImageStyles } from './ripple-image.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> &
    RippleImageOptions & {
      /** Describes the picture; leave it out when the image is decoration. */
      alt?: string
      class?: string
    }

  let { src, alt, amplitude, trail, paper, class: className, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  let ripple: ReturnType<typeof createRippleImage> | undefined
  const options = $derived<RippleImageOptions>({ src, amplitude, trail, paper })

  onMount(() => {
    ripple = createRippleImage(root!, options)
    return () => ripple?.destroy()
  })

  $effect(() => ripple?.update(options))
</script>

<div
  bind:this={root}
  data-slot="ripple-image"
  role={alt ? 'img' : undefined}
  aria-label={alt || undefined}
  class={rippleImageStyles().root({ class: className })}
  {...rest}
></div>
