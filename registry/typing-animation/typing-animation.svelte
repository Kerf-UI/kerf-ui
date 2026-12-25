<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTypingAnimation } from './typing-animation.core'
  import { stylesheet, typingAnimationStyles } from './typing-animation.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
    /** A single text to type. Use `words` for several. */
    text?: string
    /** Several texts, typed and deleted one after the other. */
    words?: string[]
    /** The element to render. */
    as?: 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
    /** Time to type one character, in milliseconds. */
    typeSpeed?: number
    /** Time to delete one character, in milliseconds. Half of `typeSpeed` by default. */
    deleteSpeed?: number
    /** Wait before typing starts, in milliseconds. */
    delay?: number
    /** Time a finished word stays before it is deleted, in milliseconds. */
    pauseDelay?: number
    /** Start over after the last word instead of stopping on it. */
    loop?: boolean
    /** Wait for the text to scroll into view. */
    startOnView?: boolean
    /** Show the cursor. */
    showCursor?: boolean
    /** Blink the cursor while nothing is typed. */
    blinkCursor?: boolean
    /** Shape of the cursor. */
    cursorStyle?: 'line' | 'block' | 'underscore'
    class?: string
  }

  let {
    text,
    words,
    as = 'span',
    typeSpeed = 80,
    deleteSpeed,
    delay = 0,
    pauseDelay = 1500,
    loop = false,
    startOnView = true,
    showCursor = true,
    blinkCursor = true,
    cursorStyle = 'line',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLElement>()
  let typed = $state<HTMLSpanElement>()
  let typing: ReturnType<typeof createTypingAnimation> | undefined
  const styles = typingAnimationStyles()
  const list = $derived(words ?? (text ? [text] : []))
  const options = $derived({
    words: list,
    typeSpeed,
    deleteSpeed: deleteSpeed ?? typeSpeed / 2,
    delay,
    pauseDelay,
    loop,
    startOnView,
  })

  onMount(() => {
    typing = createTypingAnimation(root!, typed!, options)
    return () => typing?.destroy()
  })

  $effect(() => typing?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={as}
  bind:this={root}
  class={styles.root({ class: `kerf-ty ${className ?? ''}` })}
  data-cursor={cursorStyle}
  data-blink={blinkCursor}
  {...rest}
>
  <span class={styles.sr()}>{list.join(', ')}</span>
  <span bind:this={typed} class="kerf-ty-text" aria-hidden="true"></span>{#if showCursor}<span
      class="kerf-ty-cursor"
      aria-hidden="true"
    ></span>{/if}
</svelte:element>
