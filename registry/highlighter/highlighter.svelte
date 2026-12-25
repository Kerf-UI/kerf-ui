<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createHighlighter,
    type HighlighterAction,
    type HighlighterOptions,
  } from './highlighter.core'
  import { highlighterStyles } from './highlighter.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'color' | 'children'> & {
    action?: HighlighterAction
    color?: string
    strokeWidth?: number
    animationDuration?: number
    iterations?: number
    padding?: number
    multiline?: boolean
    trigger?: 'view' | 'load'
    class?: string
    children?: Snippet
  }

  let {
    action = 'highlight',
    color,
    strokeWidth = 1.5,
    animationDuration = 600,
    iterations = 2,
    padding = 2,
    multiline = true,
    trigger = 'view',
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLSpanElement>()
  let mark: ReturnType<typeof createHighlighter> | undefined
  const options: HighlighterOptions = $derived({
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
    trigger,
  })

  onMount(() => {
    mark = createHighlighter(root!, options)
    return () => mark?.destroy()
  })

  $effect(() => mark?.update(options))
</script>

<span bind:this={root} class={highlighterStyles({ class: className })} {...rest}>
  {@render children?.()}
</span>
