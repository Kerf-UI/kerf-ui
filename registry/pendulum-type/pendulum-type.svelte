<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createPendulumType, type PendulumTypeOptions } from './pendulum-type.core'
  import { pendulumTypeStyles, stylesheet } from './pendulum-type.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'color'> &
    Partial<PendulumTypeOptions> & {
      /** A small line under the headline. */
      caption?: string
      /** Show the threads and rails. */
      threads?: boolean
      /** Font size; any CSS length. */
      fontSize?: string
      /** Headline colour; defaults to the theme foreground. */
      color?: string
      class?: string
    }

  let {
    text = 'Kerf UI',
    caption,
    interval = 6,
    stagger = 0.075,
    swing = 16,
    interactive = true,
    threads = true,
    fontSize = 'clamp(2.4rem, 12vw, 4.75rem)',
    color,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let display = $state<HTMLDivElement>()
  let engine: ReturnType<typeof createPendulumType> | undefined
  const styles = pendulumTypeStyles()
  const options = $derived({ text, interval, stagger, swing, interactive })

  onMount(() => {
    engine = createPendulumType(root!, display!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={styles.root({ class: className })}
  data-threads={threads ? '' : undefined}
  style={color ? `color:${color};${style ?? ''}` : style}
  {...rest}
>
  <p class={styles.sr()}>{text}</p>
  <div
    bind:this={display}
    class={styles.line()}
    style="font-size:{fontSize}"
    aria-hidden="true"
  ></div>
  {#if caption}<p class={styles.caption()}>{caption}</p>{/if}
</div>
