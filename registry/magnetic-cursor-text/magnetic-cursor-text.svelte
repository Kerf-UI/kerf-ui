<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    createMagneticCursorText,
    type MagneticCursorTextOptions,
  } from './magnetic-cursor-text.core'
  import { magneticCursorTextStyles, stylesheet } from './magnetic-cursor-text.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<MagneticCursorTextOptions> & { class?: string }

  let {
    text = 'Pull me closer',
    radius = 180,
    strength = 22,
    mode = 'attract',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let display = $state<HTMLSpanElement>()
  let engine: ReturnType<typeof createMagneticCursorText> | undefined
  const styles = magneticCursorTextStyles()
  const options = $derived({ text, radius, strength, mode })

  onMount(() => {
    engine = createMagneticCursorText(root!, display!, options)
    return () => engine?.destroy()
  })

  $effect(() => engine?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div bind:this={root} class={styles.root({ class: className })} {...rest}>
  <p class={styles.line()}>
    <span class={styles.sr()}>{text}</span>
    <span bind:this={display} aria-hidden="true"></span>
  </p>
</div>
