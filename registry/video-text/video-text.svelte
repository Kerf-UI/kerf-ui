<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createVideoText } from './video-text.core'
  import { stylesheet, videoTextStyles } from './video-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** One or more video URLs. Without it, a gradient of the theme colours drifts behind the text. */
    src?: string | string[]
    /** Image shown until the video plays, and kept for visitors who ask for reduced motion. */
    poster?: string
    class?: string
    children?: Snippet
  }

  let { src, poster, class: className, children, ...rest }: Props = $props()

  let root = $state<HTMLDivElement>()
  const styles = videoTextStyles()
  const sources = $derived(src === undefined ? [] : [src].flat())

  onMount(() => {
    const instance = createVideoText(root!)
    return () => instance.destroy()
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  <div data-video-text-mask="" aria-hidden="true" class={styles.mask()}>
    {#if sources.length}
      <video class={styles.media()} {poster} muted loop playsinline preload="auto">
        {#each sources as url (url)}
          <source src={url} />
        {/each}
      </video>
    {:else}
      <div class={styles.media({ class: 'kerf-video-text-flow' })}></div>
    {/if}
  </div>
  <span data-video-text-label="" class="sr-only">{@render children?.()}</span>
</div>
