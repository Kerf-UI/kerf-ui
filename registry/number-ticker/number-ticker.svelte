<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createNumberTicker,
    formatNumber,
    tickerRange,
    type NumberTickerOptions,
  } from './number-ticker.core'
  import { numberTickerStyles } from './number-ticker.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children'> &
    Pick<NumberTickerOptions, 'value'> &
    Partial<Omit<NumberTickerOptions, 'value'>> & { class?: string }

  let {
    value,
    startValue = 0,
    direction = 'up',
    delay = 0,
    decimalPlaces = 0,
    locale = 'en-US',
    class: className,
    ...rest
  }: Props = $props()

  let visible = $state<HTMLSpanElement>()
  let ticker: ReturnType<typeof createNumberTicker> | undefined
  const options = $derived({ value, startValue, direction, delay, decimalPlaces, locale })
  const range = $derived(tickerRange(options))
  const styles = numberTickerStyles()

  onMount(() => {
    ticker = createNumberTicker(visible!, options)
    return () => ticker?.destroy()
  })

  $effect(() => ticker?.update(options))
</script>

<span class={styles.root({ class: className })} {...rest}>
  <span class={styles.sr()}>{formatNumber(range.to, decimalPlaces, locale)}</span>
  <span bind:this={visible} class={styles.digits()} aria-hidden="true">
    {formatNumber(range.from, decimalPlaces, locale)}
  </span>
</span>
