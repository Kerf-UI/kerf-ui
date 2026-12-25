<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { backlightFilter, backlightStyles } from './backlight.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    /** Blur radius of the glow, in pixels. */
    blur?: number
    /** How vivid the glow is compared with the content. */
    saturation?: number
    /** Opacity of the glow, from 0 to 1. */
    glow?: number
    children?: Snippet
  }

  let {
    blur = 24,
    saturation = 3,
    glow = 0.9,
    class: className,
    children,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const id = $derived('kerf-backlight-' + uid.replace(/[^a-z0-9]/gi, ''))
  const f = $derived(backlightFilter(blur, saturation, glow))
  const styles = backlightStyles()
</script>

<div class={styles.root({ class: className })} {...rest}>
  <svg width="0" height="0" class="absolute" aria-hidden="true" focusable="false">
    <filter {id} x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={f.blur} result="blurred" />
      <feColorMatrix in="blurred" type="saturate" values={String(f.saturation)} result="vivid" />
      <feComponentTransfer in="vivid" result="glow">
        <feFuncA type="linear" slope={f.glow} />
      </feComponentTransfer>
      <feMerge>
        <feMergeNode in="glow" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </svg>
  <div class={styles.content()} style:filter="url(#{id})">
    {@render children?.()}
  </div>
</div>
