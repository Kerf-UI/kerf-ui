<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { terminalStyles } from './terminal.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    class?: string
    /** The text to type. */
    children: Snippet
    /** Milliseconds to wait: after the previous line in a sequence, or from the start otherwise. */
    delay?: number
    /** Milliseconds per character. */
    duration?: number
  }

  let { children, delay = 0, duration = 40, class: className, ...rest }: Props = $props()

  const s = terminalStyles()
</script>

<div
  data-terminal-item="typing"
  data-state="idle"
  data-delay={delay}
  data-duration={duration}
  class={s.typing({ class: className })}
  {...rest}
>
  <span class={s.source()}>{@render children()}</span>
  <span class={s.typed()} data-terminal-typed aria-hidden="true"></span>
</div>
