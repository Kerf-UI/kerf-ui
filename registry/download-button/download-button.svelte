<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    DOWNLOAD_BUTTON_LABELS,
    createDownloadButton,
    type DownloadButtonOptions,
  } from './download-button.core'
  import { downloadButtonStyles, stylesheet } from './download-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<DownloadButtonOptions> & {
      variant?: 'primary' | 'secondary'
      size?: 'md' | 'sm'
      class?: string
    }

  let {
    action,
    label = 'Download',
    doneLabel = 'Open file',
    meta = 'kerf-ui-kit.zip · 24 MB',
    onOpen,
    fail = 'never',
    duration = 2600,
    autoplay = false,
    resetAfter = 0,
    variant = 'primary',
    size = 'md',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createDownloadButton> | undefined
  const options = $derived({
    action,
    label,
    doneLabel,
    meta,
    onOpen,
    fail,
    duration,
    autoplay,
    resetAfter,
  })

  onMount(() => {
    button = createDownloadButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={downloadButtonStyles({ class: className })}
  data-phase="idle"
  data-variant={variant}
  data-size={size}
  {...rest}
>
  <button type="button" class="kerf-dl-btn" data-phase="idle">
    <span class="kerf-dl-fill" aria-hidden="true"></span>
    <span class="kerf-dl-ico" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 20 20">
        <g class="kerf-dl-bob">
          <path d="M10 3.6v9" pathLength="1" class="kerf-dl-arrow" />
          <path d="m6 8.8 4 4.1 4-4.1" pathLength="1" class="kerf-dl-arrow" />
        </g>
        <path d="M4.8 16.4h10.4" pathLength="1" class="kerf-dl-tray" />
        <path d="m5.6 10.4 3 3 5.8-6.2" pathLength="1" class="kerf-dl-check" />
        <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength="1" class="kerf-dl-retry" />
        <path d="M15.2 4.6v3.2H12" pathLength="1" class="kerf-dl-retry kerf-dl-retry-h" />
      </svg>
    </span>
    <span class="kerf-dl-text">{label}</span>
  </button>

  <p class="kerf-dl-hint" aria-hidden="true">
    <span><i class="kerf-dl-dot"></i>{meta}</span>
  </p>

  <span class="kerf-dl-sr" aria-live="polite"></span>

  <!-- hidden twins: each state's exact width, so the morph lands exactly -->
  <span class="kerf-dl-measure" aria-hidden="true">
    <span class="kerf-dl-btn kerf-dl-btn-m" data-twin="idle">
      <span class="kerf-dl-ico"></span>
      <span class="kerf-dl-text">{label}</span>
    </span>
    <span class="kerf-dl-btn kerf-dl-btn-m" data-twin="loading" data-phase="loading">
      <span class="kerf-dl-ico"></span>
      <span class="kerf-dl-text">{DOWNLOAD_BUTTON_LABELS.progress}</span>
    </span>
    <span class="kerf-dl-btn kerf-dl-btn-m" data-twin="success" data-phase="success">
      <span class="kerf-dl-ico"></span>
      <span class="kerf-dl-text">{doneLabel}</span>
    </span>
    <span class="kerf-dl-btn kerf-dl-btn-m" data-twin="error" data-phase="error">
      <span class="kerf-dl-ico"></span>
      <span class="kerf-dl-text">{DOWNLOAD_BUTTON_LABELS.error}</span>
    </span>
  </span>
</div>
