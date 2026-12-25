<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { createRays, rayVars } from './light-rays.core'
  import {
    GLOW_LEFT,
    GLOW_RIGHT,
    lightRaysStyles,
    lightRaysVars,
    stylesheet,
  } from './light-rays.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'color'> & {
    /** Number of rays. Also seeds their layout, so the same count always looks the same. */
    count?: number
    /** Colour of the rays and glows. Any CSS colour, theme variables included. */
    color?: string
    /** Blur of each ray, in pixels. */
    blur?: number
    /** Seconds for one cycle of the rays. */
    speed?: number
    /** Height of a ray, as any CSS length. */
    length?: string
    class?: string
  }

  let {
    count = 7,
    color = 'color-mix(in srgb, var(--highlight) 20%, transparent)',
    blur = 36,
    speed = 14,
    length = '70vh',
    class: className,
    style,
    ...rest
  }: Props = $props()

  const styles = lightRaysStyles()
  const rays = $derived(createRays(count, Math.max(speed, 0.1)))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  class={styles.root({ class: className })}
  style="{lightRaysVars({ color, blur, length })};{style ?? ''}"
  {...rest}
>
  <div class={styles.inner()}>
    <div aria-hidden="true" class={styles.glow()} style:background={GLOW_LEFT}></div>
    <div aria-hidden="true" class={styles.glow()} style:background={GLOW_RIGHT}></div>
    {#each rays as r, i (i)}
      <div class={styles.ray()} style={rayVars(r)}></div>
    {/each}
  </div>
</div>
