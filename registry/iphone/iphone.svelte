<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { frame, iphoneStyles, RATIO, screenBox, VIEWBOX } from './iphone.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    /** Image shown on the screen. Ignored when `videoSrc` or children are given. */
    src?: string
    /** Looping, muted video shown on the screen. */
    videoSrc?: string
    children?: Snippet
  }

  let { src, videoSrc, class: className, style, children, ...rest }: Props = $props()

  const s = iphoneStyles()
  const screenStyle = Object.entries(screenBox)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}:${v}`)
    .join(';')
</script>

<div class={s.root({ class: className })} style="aspect-ratio:{RATIO};{style ?? ''}" {...rest}>
  <div class={s.screen()} style={screenStyle}>
    {#if children}
      {@render children()}
    {:else if videoSrc}
      <video class={s.media()} src={videoSrc} autoplay loop muted playsinline preload="metadata"
      ></video>
    {:else if src}
      <img class={s.media()} {src} alt="" loading="lazy" decoding="async" />
    {/if}
  </div>
  <svg class={s.svg()} viewBox={VIEWBOX} fill="none" aria-hidden="true">
    <path d={frame.edge.d} class={frame.edge.class} fill-rule="evenodd" />
    {#each frame.buttons as d (d)}
      <path {d} class={s.buttons()} />
    {/each}
    <path d={frame.bezel.d} class={frame.bezel.class} fill-rule="evenodd" />
    <path d={frame.island} class={s.island()} />
    <path d={frame.lensRing} class={s.lensRing()} />
    <path d={frame.lens} class={s.lens()} />
  </svg>
</div>
