<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    DEFAULT_STAGGER,
    createTextAnimate,
    splitText,
    type TextAnimateBy,
    type TextAnimation,
  } from './text-animate.core'
  import { stylesheet, textAnimateStyles } from './text-animate.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
    /** The text to animate. Use `\n` to start a new line with `by="line"`. */
    text: string
    /** The element to render. */
    as?:
      'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li' | 'section' | 'article'
    /** The preset each piece plays. */
    animation?: TextAnimation
    /** What a piece is: the whole text, a word, a character or a line. */
    by?: TextAnimateBy
    /** Time before the first piece starts, in milliseconds. */
    delay?: number
    /** Duration of one piece, in milliseconds. */
    duration?: number
    /** Pause between two pieces, in milliseconds. Defaults to a value that suits `by`. */
    stagger?: number
    /** Wait for the text to scroll into view. */
    startOnView?: boolean
    /** Animate the first time only, instead of on every return into view. */
    once?: boolean
    /** Class applied to each animated piece. */
    segmentClassName?: string
    class?: string
  }

  let {
    text,
    as = 'p',
    animation = 'blurInUp',
    by = 'word',
    delay = 0,
    duration = 600,
    stagger,
    startOnView = true,
    once = false,
    segmentClassName,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLElement>()
  let anim: ReturnType<typeof createTextAnimate> | undefined
  const styles = textAnimateStyles()
  const tokens = $derived(splitText(text, by))
  const segClass = $derived(`kerf-ta-seg${segmentClassName ? ` ${segmentClassName}` : ''}`)
  const vars = $derived(
    `--kerf-ta-delay:${delay}ms;--kerf-ta-duration:${duration}ms;--kerf-ta-stagger:${stagger ?? DEFAULT_STAGGER[by]}ms;${style ?? ''}`,
  )

  onMount(() => {
    anim = createTextAnimate(root!, { startOnView, once })
    return () => anim?.destroy()
  })

  $effect(() => anim?.update({ startOnView, once }))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={as}
  bind:this={root}
  class={styles.root({ class: `kerf-ta ${className ?? ''}` })}
  data-animation={animation}
  data-by={by}
  style={vars}
  {...rest}
>
  <span class={styles.sr()}>{text}</span>
  <span class={styles.body()} aria-hidden="true">
    {#each tokens as token, i (i)}
      {#if token.kind === 'space'}
        {token.text}
      {:else if token.kind === 'segment'}
        <span class={segClass} style="--i:{token.index}">{token.text}</span>
      {:else}
        <span class="kerf-ta-word">
          {#each token.chars as c (c.index)}
            <span class={segClass} style="--i:{c.index}">{c.text}</span>
          {/each}
        </span>
      {/if}
    {/each}
  </span>
</svelte:element>
