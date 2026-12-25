<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import SafariIcon from './safari-icon.svelte'
  import { RATIO, safariStyles } from './safari.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    /** Address shown in the address bar. */
    url?: string
    /** `simple` keeps only the traffic lights and the address bar. */
    mode?: 'default' | 'simple'
    /** Image shown in the window. Ignored when `videoSrc` or children are given. */
    src?: string
    /** Looping, muted video shown in the window. */
    videoSrc?: string
    children?: Snippet
  }

  let {
    url = 'kerfui.com',
    mode = 'default',
    src,
    videoSrc,
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  const s = safariStyles()
  const full = $derived(mode === 'default')
</script>

<div class={s.root({ class: className })} style="aspect-ratio:{RATIO};{style ?? ''}" {...rest}>
  <div class={s.window()}>
    <div class={s.toolbar()}>
      <div class={s.group()} aria-hidden="true">
        <span class={s.dots()}>
          <i class={s.dot()}></i>
          <i class={s.dot()}></i>
          <i class={s.dot()}></i>
        </span>
        {#if full}
          <SafariIcon name="sidebar" class={s.icon()} />
          <SafariIcon name="back" class={s.icon()} />
          <SafariIcon name="forward" class={s.icon()} />
        {/if}
      </div>
      <div class={s.pill()}>
        <SafariIcon name="lock" class={s.pillIcon()} />
        <span class={s.url()}>{url}</span>
        {#if full}
          <SafariIcon name="reload" class={s.pillReload()} />
        {/if}
      </div>
      {#if full}
        <div class={s.groupEnd()} aria-hidden="true">
          <SafariIcon name="share" class={s.icon()} />
          <SafariIcon name="plus" class={s.icon()} />
          <SafariIcon name="tabs" class={s.icon()} />
        </div>
      {/if}
    </div>
    <div class={s.screen()}>
      {#if children}
        {@render children()}
      {:else if videoSrc}
        <video class={s.media()} src={videoSrc} autoplay loop muted playsinline preload="metadata"
        ></video>
      {:else if src}
        <img class={s.media()} {src} alt="" loading="lazy" decoding="async" />
      {/if}
    </div>
  </div>
</div>
