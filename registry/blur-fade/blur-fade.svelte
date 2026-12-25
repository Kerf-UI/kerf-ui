<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createBlurFade, type BlurFadeOptions } from './blur-fade.core'
  import { blurFadeStyles, blurFadeVars, stylesheet, type BlurFadeLook } from './blur-fade.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> &
    Partial<BlurFadeLook> &
    Partial<BlurFadeOptions> & { class?: string }

  let {
    delay = 0,
    duration = 0.6,
    offset = 12,
    direction = 'down',
    blur = '8px',
    inView = false,
    inViewMargin = '-50px',
    once = true,
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let fade: ReturnType<typeof createBlurFade> | undefined
  const options = $derived({ inView, inViewMargin, once })
  const vars = $derived(
    Object.entries(blurFadeVars({ delay, duration, offset, direction, blur }))
      .map(([key, value]) => `${key}:${value}`)
      .join(';'),
  )

  onMount(() => {
    fade = createBlurFade(root!, options)
    return () => fade?.destroy()
  })

  $effect(() => fade?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  data-state="hidden"
  class={blurFadeStyles({ class: className })}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  {@render children?.()}
</div>
