<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createAnimatedGroup, type AnimatedGroupWhen } from './animated-group.core'
  import {
    animatedGroupStyles,
    stylesheet,
    type AnimatedGroupDirection,
    type AnimatedGroupPreset,
  } from './animated-group.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
    /** The way each child comes in. */
    preset?: AnimatedGroupPreset
    /** Where `slide` and `blur-slide` come from. */
    direction?: AnimatedGroupDirection
    /** Start on mount, or when the group first scrolls into view. */
    when?: AnimatedGroupWhen
    /** Time between one child and the next, in milliseconds. */
    stagger?: number
    /** Time before the first child, in milliseconds. */
    delay?: number
    /** Duration of each child's animation, in milliseconds. Defaults to the preset's own. */
    duration?: number
    /** The element to render. */
    as?: string
    class?: string
    children?: Snippet
  }

  let {
    preset = 'blur-slide',
    direction = 'up',
    when = 'view',
    stagger = 80,
    delay = 0,
    duration,
    as: tag = 'div',
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLElement>()
  let instance: ReturnType<typeof createAnimatedGroup> | undefined

  const vars = $derived(
    `--kerf-ag-stagger:${stagger}ms;--kerf-ag-delay:${delay}ms;` +
      (duration === undefined ? '' : `--kerf-ag-duration:${duration}ms;`) +
      (style ?? ''),
  )

  onMount(() => {
    instance = createAnimatedGroup(root!, { when })
    return () => instance?.destroy()
  })

  $effect(() => instance?.update({ when }))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<svelte:element
  this={tag}
  bind:this={root}
  class={animatedGroupStyles({ class: className })}
  data-preset={preset}
  data-direction={direction}
  style={vars}
  {...rest}
>
  {@render children?.()}
</svelte:element>
