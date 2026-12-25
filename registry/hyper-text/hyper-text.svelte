<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { DEFAULT_CHARACTER_SET, createHyperText, type HyperTextOptions } from './hyper-text.core'
  import { hyperTextStyles } from './hyper-text.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> &
    Partial<HyperTextOptions> & {
      /** The element to render. */
      as?: 'div' | 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'li'
      class?: string
    }

  let {
    text = '',
    as = 'div',
    duration = 800,
    delay = 0,
    startOnView = false,
    animateOnHover = true,
    characterSet = DEFAULT_CHARACTER_SET,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLElement>()
  let display = $state<HTMLSpanElement>()
  let hyper: ReturnType<typeof createHyperText> | undefined
  const styles = hyperTextStyles()
  const options = $derived({ text, duration, delay, startOnView, animateOnHover, characterSet })

  onMount(() => {
    hyper = createHyperText(root!, display!, options)
    return () => hyper?.destroy()
  })

  $effect(() => hyper?.update(options))
</script>

<svelte:element this={as} bind:this={root} class={styles.root({ class: className })} {...rest}>
  <span class={styles.sr()}>{text}</span>
  <span bind:this={display} class={styles.display()} aria-hidden="true">{text}</span>
</svelte:element>
