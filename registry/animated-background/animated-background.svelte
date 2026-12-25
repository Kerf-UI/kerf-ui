<!-- Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick. -->
<script lang="ts">
  import { onMount, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createAnimatedBackground,
    type AnimatedBackgroundOptions,
    type AnimatedBackgroundTrigger,
  } from './animated-background.core'
  import { animatedBackgroundStyles, stylesheet } from './animated-background.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    /** What moves the highlight: a click on an item, or the pointer or focus being on one. */
    trigger?: AnimatedBackgroundTrigger
    /** The selected id, when you control it (click trigger). */
    value?: string | null
    /** The id selected at the start. */
    defaultValue?: string | null
    onValueChange?: (id: string | null) => void
    /** Duration of the slide, in milliseconds. */
    duration?: number
    /** Classes of the highlight: colour, radius, border. */
    highlightClass?: string
    class?: string
    children?: Snippet
  }

  let {
    trigger = 'click',
    value,
    defaultValue,
    onValueChange,
    duration = 480,
    highlightClass,
    class: className,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let instance: ReturnType<typeof createAnimatedBackground> | undefined
  const options: AnimatedBackgroundOptions = $derived({
    trigger,
    value,
    defaultValue,
    onValueChange,
    duration,
  })
  const styles = animatedBackgroundStyles()

  onMount(() => {
    instance = createAnimatedBackground(root!, options)
    return () => instance?.destroy()
  })

  $effect(() => instance?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  {@render children?.()}
  <span aria-hidden="true" class={styles.highlight({ class: highlightClass })}></span>
</div>
