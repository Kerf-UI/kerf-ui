<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    UPLOAD_BUTTON_DROP_LABEL,
    createUploadButton,
    type UploadButtonOptions,
  } from './upload-button.core'
  import { uploadButtonStyles, stylesheet } from './upload-button.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<UploadButtonOptions> & {
      variant?: 'primary' | 'secondary'
      size?: 'md' | 'sm'
      class?: string
    }

  let {
    action,
    label = 'Upload file',
    meta = 'PNG, JPG or PDF · up to 10 MB',
    accept = '',
    maxSize = 0,
    sample,
    onClear,
    fail = 'never',
    duration = 2800,
    autoplay = false,
    resetAfter = 0,
    variant = 'primary',
    size = 'md',
    class: className,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let button: ReturnType<typeof createUploadButton> | undefined
  const options = $derived({
    action,
    label,
    meta,
    accept,
    maxSize,
    sample,
    onClear,
    fail,
    duration,
    autoplay,
    resetAfter,
  })

  onMount(() => {
    button = createUploadButton(root!, options)
    return () => button?.destroy()
  })

  $effect(() => button?.update(options))
</script>

{#snippet kind()}
  <span class="kerf-upl-kind">
    <svg width="18" height="18" viewBox="0 0 20 20">
      <g data-k="file">
        <path d="M5.5 2.5h6L15 6v10.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1Z" />
        <path d="M11.5 2.5V6H15" />
      </g>
      <g data-k="image">
        <rect x="2.5" y="3.5" width="15" height="13" rx="2.5" />
        <circle cx="7" cy="8" r="1.4" />
        <path d="m3 15 4.5-4.5 3.5 3.5 2.5-2.5 3.5 3.5" />
      </g>
      <g data-k="video">
        <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
        <path d="m8.4 7.9 4 2.1-4 2.1Z" />
      </g>
    </svg>
  </span>
{/snippet}

{#snippet tail()}
  <span class="kerf-upl-tail" aria-hidden="true">
    <svg width="24" height="24" viewBox="0 0 20 20">
      <circle cx="10" cy="10" r="7.5" class="kerf-upl-track" />
      <circle cx="10" cy="10" r="7.5" pathLength="100" class="kerf-upl-ring" />
      <path d="m6.2 10.4 2.6 2.6 5-5.4" pathLength="1" class="kerf-upl-check" />
      <path d="M14.4 7.4A5 5 0 1 0 15 11" pathLength="1" class="kerf-upl-retry" />
      <path d="M15.2 4.6v3.2H12" pathLength="1" class="kerf-upl-retry kerf-upl-retry-h" />
    </svg>
  </span>
{/snippet}

{#snippet cross()}
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="m3 3 6 6M9 3 3 9" />
  </svg>
{/snippet}

{#snippet lead(text: string)}
  <span class="kerf-upl-lead">
    <span class="kerf-upl-ico" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 20 20">
        <g class="kerf-upl-up">
          <path d="M10 12.8V3.8" />
          <path d="m6 7.8 4-4.1 4 4.1" />
        </g>
        <path d="M4.8 16.4h10.4" />
      </svg>
    </span>
    <span class="kerf-upl-text">{text}</span>
  </span>
{/snippet}

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={uploadButtonStyles({ class: className })}
  data-phase="idle"
  data-variant={variant}
  data-size={size}
  {...rest}
>
  <div class="kerf-upl-pill" data-phase="idle">
    <button type="button" class="kerf-upl-main">
      {@render lead(label)}
      <span class="kerf-upl-chip" data-kind="file" aria-hidden="true">
        {@render kind()}
        <span class="kerf-upl-name"></span>
      </span>
      {@render tail()}
    </button>
    <button type="button" class="kerf-upl-x" aria-label="Remove file">
      {@render cross()}
    </button>
  </div>

  <p class="kerf-upl-hint" aria-hidden="true">
    <span><i class="kerf-upl-dot"></i>{meta}</span>
  </p>

  {#if sample}
    <button type="button" class="kerf-upl-sample">Try with a sample</button>
  {/if}

  <input
    type="file"
    class="kerf-upl-input"
    accept={accept || undefined}
    tabindex="-1"
    aria-hidden="true"
  />
  <span class="kerf-upl-sr" aria-live="polite"></span>

  <!-- hidden twins: each state's exact width, so the morph lands exactly -->
  <span class="kerf-upl-measure" aria-hidden="true">
    <span class="kerf-upl-pill kerf-upl-pill-m" data-twin="idle" data-phase="idle">
      <span class="kerf-upl-main">{@render lead(label)}</span>
    </span>
    <span class="kerf-upl-pill kerf-upl-pill-m" data-twin="drop" data-phase="idle" data-drag="1">
      <span class="kerf-upl-main">{@render lead(UPLOAD_BUTTON_DROP_LABEL)}</span>
    </span>
    <span class="kerf-upl-pill kerf-upl-pill-m" data-twin="file" data-phase="loading">
      <span class="kerf-upl-main">
        <span class="kerf-upl-chip" data-kind="file">
          {@render kind()}
          <span class="kerf-upl-name"></span>
        </span>
        {@render tail()}
      </span>
      <span class="kerf-upl-x">{@render cross()}</span>
    </span>
  </span>
</div>
