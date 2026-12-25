<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createPressWeightText, type PressWeightTextOptions } from './press-weight-text.core'
  import { pressWeightTextStyles, stylesheet } from './press-weight-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<PressWeightTextOptions> & { class?: string }

  let {
    text = 'Pressure',
    min = 200,
    max = 700,
    spread = 1.6,
    rate = 2.2,
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let display = $state<HTMLSpanElement>()
  let engine: ReturnType<typeof createPressWeightText> | undefined
  const styles = pressWeightTextStyles()
  const options = $derived({ text, min, max, spread, rate })

  onMount(() => {
    engine = createPressWeightText(root!, display!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<!-- why: a keyboard user can focus the word and press Space or Enter to add weight. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  bind:this={root}
  role="img"
  aria-label="{text}. Press and hold to add weight."
  tabindex="0"
  class={styles.root({ class: className })}
  {...rest}
>
  <span bind:this={display} class={styles.display()}></span>
</div>
