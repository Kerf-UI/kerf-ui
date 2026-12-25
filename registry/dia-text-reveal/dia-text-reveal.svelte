<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createDiaTextReveal, type DiaTextRevealOptions } from './dia-text-reveal.core'
  import { diaGradient, diaTextRevealStyles, stylesheet } from './dia-text-reveal.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children' | 'color'> &
    Partial<Omit<DiaTextRevealOptions, 'texts' | 'onChange'>> & {
      /** The text to reveal. Several strings take turns when `repeat` is on. */
      text: string | string[]
      /** Colours of the band that sweeps across, left to right. Any CSS colour. */
      colors?: string[]
      /** Colour of the text once revealed. */
      textColor?: string
      class?: string
    }

  let {
    text,
    colors = ['var(--highlight)', 'var(--primary)', 'var(--foreground)'],
    textColor = 'var(--foreground)',
    duration = 1.5,
    delay = 0,
    repeat = false,
    repeatDelay = 0.5,
    startOnView = true,
    once = true,
    fixedWidth = false,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLSpanElement>()
  let reveal: ReturnType<typeof createDiaTextReveal> | undefined
  let active = $state(0)
  const texts = $derived(Array.isArray(text) ? text : [text])
  const options = $derived({
    texts,
    duration,
    delay,
    repeat,
    repeatDelay,
    startOnView,
    once,
    fixedWidth,
    onChange: (index: number) => (active = index),
  })

  onMount(() => {
    reveal = createDiaTextReveal(root!, options)
    return () => reveal?.destroy()
  })

  $effect(() => reveal?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span
  bind:this={root}
  class={diaTextRevealStyles({ multi: texts.length > 1, class: className })}
  style="background-image:{diaGradient(colors, textColor)};{style ?? ''}"
  {...rest}
>
  {texts[active] ?? texts[0]}
</span>
