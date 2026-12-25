<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import {
    beamVars,
    borderBeamStyles,
    cssText,
    stylesheet,
    type BorderBeamOptions,
  } from './border-beam.styles'

  type Props = Partial<BorderBeamOptions> & {
    /** Classes for the beam itself, e.g. to override its gradient. */
    class?: string
    style?: string
  }

  let {
    size = 80,
    duration = 6,
    delay = 0,
    colorFrom = 'var(--primary)',
    colorTo = 'var(--highlight)',
    reverse = false,
    initialOffset = 0,
    borderWidth = 1,
    radius = 'var(--radius)',
    class: className,
    style,
  }: Props = $props()

  const slots = borderBeamStyles()
  const vars = $derived(
    beamVars({
      size,
      duration,
      delay,
      colorFrom,
      colorTo,
      reverse,
      initialOffset,
      borderWidth,
      radius,
    }),
  )
  const beamStyle = $derived([cssText(vars.beam), style].filter(Boolean).join(';'))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<span aria-hidden="true" class={slots.frame()} style={cssText(vars.frame)}>
  <span class={slots.beam({ class: className })} style={beamStyle}></span>
</span>
