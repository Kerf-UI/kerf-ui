<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { pulsatingButtonStyles, pulseVars, stylesheet } from './pulsating-button.styles'

  type Props = Omit<HTMLButtonAttributes, 'class'> & {
    /** Colour of the ring. Defaults to the button's own colour, `--bg`, which is the theme's primary. */
    pulseColor?: string
    /** Time of one pulse, as a CSS time. */
    duration?: string
    /** How far the ring grows, as a CSS length. */
    distance?: string
    /** "pulse" breathes in and out, "ripple" sends the ring out and fades it. */
    variant?: 'pulse' | 'ripple'
    class?: string
  }

  let {
    pulseColor,
    duration = '2.4s',
    distance = '12px',
    variant,
    class: className,
    style,
    children,
    ...rest
  }: Props = $props()

  const styles = $derived(pulsatingButtonStyles({ variant }))
  const vars = $derived(
    Object.entries(pulseVars({ pulseColor, duration, distance }))
      .map(([name, value]) => `${name}:${value}`)
      .join(';'),
  )
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<button
  type="button"
  class={styles.root({ class: className })}
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <span class={styles.label()}>{@render children?.()}</span>
  <span class={styles.ring()} aria-hidden="true"></span>
</button>
