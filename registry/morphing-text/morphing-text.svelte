<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createMorphingText } from './morphing-text.core'
  import { morphingTextStyles, stylesheet } from './morphing-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** The texts to melt through, in order, looping. */
    texts: string[]
    /** Time one text takes to melt into the next, in seconds. */
    morphTime?: number
    /** Time a text rests before the next morph, in seconds. */
    cooldownTime?: number
    class?: string
  }

  let {
    texts,
    morphTime = 1.5,
    cooldownTime = 0.5,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const uid = $props.id()
  const filterId = `kerf-mt-${uid}`
  let root = $state<HTMLDivElement>()
  let morph: ReturnType<typeof createMorphingText> | undefined
  const styles = morphingTextStyles()
  const options = $derived({ texts, morphTime, cooldownTime })

  onMount(() => {
    morph = createMorphingText(root!, options)
    return () => morph?.destroy()
  })

  $effect(() => morph?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={styles.root({ class: className })}
  style="filter:url(#{filterId}) blur(0.6px);{style ?? ''}"
  {...rest}
>
  <span class={styles.sr()}>{texts.join(', ')}</span>
  <span data-morph="from" aria-hidden="true"></span>
  <span data-morph="to" aria-hidden="true"></span>
  {#each texts as text, i (i)}
    <span data-size="" aria-hidden="true">{text}</span>
  {/each}
  <svg class="pointer-events-none absolute size-0" aria-hidden="true" focusable="false">
    <defs>
      <filter id={filterId}>
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"
        />
      </filter>
    </defs>
  </svg>
</div>
