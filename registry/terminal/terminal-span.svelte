<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { terminalStyles } from './terminal.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
    class?: string
    /** Milliseconds to wait: after the previous line in a sequence, or from the start otherwise. */
    delay?: number
    children?: Snippet
  }

  let { delay = 0, class: className, children, ...rest }: Props = $props()
</script>

<div
  data-terminal-item="span"
  data-state="idle"
  data-delay={delay}
  class={terminalStyles().span({ class: className })}
  {...rest}
>
  {@render children?.()}
</div>
