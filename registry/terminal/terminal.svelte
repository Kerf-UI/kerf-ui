<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createTerminal, type TerminalOptions } from './terminal.core'
  import { stylesheet, terminalStyles } from './terminal.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<TerminalOptions> & { class?: string; children?: Snippet }

  let { sequence = true, startOnView = true, class: className, children, ...rest }: Props = $props()

  const s = terminalStyles()
  let root = $state<HTMLDivElement>()
  let engine: ReturnType<typeof createTerminal> | undefined
  const options = $derived({ sequence, startOnView })

  onMount(() => {
    engine = createTerminal(root!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={s.root({ class: className })} {...rest}>
  <div class={s.header()} aria-hidden="true">
    <span class={s.dot()}></span>
    <span class={s.dot()}></span>
    <span class={s.dot()}></span>
  </div>
  <pre class={s.body()}><code class={s.code()}>{@render children?.()}</code></pre>
</div>
