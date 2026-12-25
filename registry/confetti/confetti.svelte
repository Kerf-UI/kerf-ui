<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { createConfettiButton, type ConfettiOptions } from './confetti.core'
  import { confettiButtonStyles } from './confetti.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & Partial<ConfettiOptions> & { class?: string }

  let {
    preset,
    colors,
    emoji,
    options,
    class: className,
    children,
    type = 'button',
    ...rest
  }: Props = $props()

  let root = $state<HTMLButtonElement>()
  let trigger: ReturnType<typeof createConfettiButton> | undefined
  const config = $derived({ preset, colors, emoji, options })

  onMount(() => {
    trigger = createConfettiButton(root!, config)
    return () => trigger?.destroy()
  })

  $effect(() => trigger?.update(config))
</script>

<button bind:this={root} {type} class={confettiButtonStyles({ class: className })} {...rest}>
  {@render children?.()}
</button>
