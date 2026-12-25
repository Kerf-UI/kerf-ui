<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { marqueeStyles, stylesheet } from './marquee.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    /** Run the other way. */
    reverse?: boolean
    /** Pause while the pointer is over the marquee or focus is inside it. */
    pauseOnHover?: boolean
    /** Scroll top to bottom instead of left to right. */
    vertical?: boolean
    /** Fade both ends into the background with a mask. */
    fade?: boolean
    /** How many copies of the content to loop. Raise it when the content is narrower than the marquee. */
    repeat?: number
    /** Seconds for one full loop. Defaults to 40. A `[--duration:20s]` class works too. */
    duration?: number
    class?: string
    children?: Snippet
  }

  let {
    reverse = false,
    pauseOnHover = false,
    vertical = false,
    fade = false,
    repeat = 4,
    duration,
    class: className,
    children,
    ...rest
  }: Props = $props()

  const styles = $derived(marqueeStyles({ vertical, reverse, pauseOnHover, fade }))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  class={styles.root({ class: className })}
  style:--duration={duration === undefined ? undefined : `${duration}s`}
  {...rest}
>
  {#each [...Array(repeat).keys()] as i (i)}
    <!-- why: copies after the first only fill the loop, so assistive tech and Tab skip them. -->
    <div class={styles.track()} aria-hidden={i > 0 ? 'true' : undefined} inert={i > 0}>
      {@render children?.()}
    </div>
  {/each}
</div>
