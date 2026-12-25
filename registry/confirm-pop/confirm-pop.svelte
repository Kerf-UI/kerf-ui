<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createConfirmPop, type ConfirmPopOptions } from './confirm-pop.core'
  import { confirmPopStyles, stylesheet } from './confirm-pop.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<ConfirmPopOptions> & { class?: string }

  let {
    label = 'Delete project',
    confirmLabel = 'Delete',
    cancelLabel = 'Keep',
    doneLabel = 'Deleted',
    tone = 'var(--destructive)',
    timeout = 4000,
    autoplay = true,
    sound = true,
    onConfirm,
    onCancel,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let pop: ReturnType<typeof createConfirmPop> | undefined
  const options = $derived({
    label,
    confirmLabel,
    cancelLabel,
    doneLabel,
    tone,
    timeout,
    autoplay,
    sound,
    onConfirm,
    onCancel,
  })
  // The liquid's filter needs an id of its own.
  const uid = $props.id()
  const goo = `kerf-cfp-goo${uid}`
  const vars = $derived(`--cfp-tone:${tone};--cfp-timeout:${timeout}ms`)

  onMount(() => {
    pop = createConfirmPop(root!, options)
    return () => pop?.destroy()
  })

  $effect(() => pop?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={confirmPopStyles({ class: className })}
  data-phase="rest"
  style={style ? `${vars};${style}` : vars}
  {...rest}
>
  <div class="kerf-cfp-stage">
    <!-- The liquid: two blobs under a blur-and-threshold filter. No text in here. -->
    <svg class="kerf-cfp-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <filter
        id={goo}
        x="-10%"
        y="-60%"
        width="120%"
        height="220%"
        color-interpolation-filters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
        <feColorMatrix
          in="b"
          mode="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
        />
      </filter>
    </svg>
    <div class="kerf-cfp-goo" style:filter={`url(#${goo})`} aria-hidden="true">
      <i class="kerf-cfp-blob kerf-cfp-a"></i>
      <i class="kerf-cfp-blob kerf-cfp-b"></i>
    </div>

    <button type="button" class="kerf-cfp-btn kerf-cfp-main" aria-expanded="false" tabindex={0}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M4.5 6h11M8 6V4.6c0-.6.4-1.1 1-1.1h2c.6 0 1 .5 1 1.1V6M6 6l.6 8.9c.1.9.8 1.6 1.7 1.6h3.4c.9 0 1.600-.7 1.700-1.600L14 6"
        />
      </svg>
      {label}
    </button>
    <div class="kerf-cfp-pair" role="group" aria-label={`${label}?`}>
      <button type="button" class="kerf-cfp-btn kerf-cfp-keep" tabindex={-1}>
        {cancelLabel}
      </button>
      <button type="button" class="kerf-cfp-btn kerf-cfp-yes" tabindex={-1}>
        <i class="kerf-cfp-clock" aria-hidden="true"></i>
        <span>{confirmLabel}</span>
      </button>
    </div>
    <div class="kerf-cfp-btn kerf-cfp-done" role="status"></div>
  </div>
</div>
