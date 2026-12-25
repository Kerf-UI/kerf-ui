<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createCoolMode, type CoolModeOptions } from './cool-mode.core'
  import { coolModeStyles, stylesheet } from './cool-mode.styles'

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, 'class'> & {
    /** What the particles look like and how fast they move. */
    options?: CoolModeOptions
    class?: string
  }

  let { options, class: className, children, ...rest }: Props = $props()

  let root = $state<HTMLSpanElement>()
  let instance: ReturnType<typeof createCoolMode> | undefined

  onMount(() => {
    instance = createCoolMode(root!, options)
    return () => instance?.destroy()
  })

  $effect(() => {
    const next = options
    instance?.update(next)
  })
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span bind:this={root} class={coolModeStyles({ class: className })} {...rest}>
  {@render children?.()}
</span>
