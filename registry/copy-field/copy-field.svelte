<script lang="ts">
  import { onMount } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { createCopyField, splitCommand, type CopyFieldOptions } from './copy-field.core'
  import { copyFieldStyles, stylesheet } from './copy-field.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> &
    Partial<CopyFieldOptions> & { class?: string }

  let {
    command = 'npx create-next-app@latest my-app',
    prompt = '$',
    tone = 'var(--primary)',
    label = 'Copy command',
    onCopy,
    sound = true,
    autoplay = true,
    class: className,
    style,
    ...rest
  }: Props = $props()

  let root = $state<HTMLDivElement>()
  let field: ReturnType<typeof createCopyField> | undefined
  const options = $derived({ command, prompt, tone, label, onCopy, sound, autoplay })
  const parts = $derived(splitCommand(command))

  onMount(() => {
    field = createCopyField(root!, options)
    return () => field?.destroy()
  })

  $effect(() => field?.update(options))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  bind:this={root}
  class={copyFieldStyles({ class: className })}
  data-state="idle"
  style={style ? `--cpf-tone:${tone};${style}` : `--cpf-tone:${tone}`}
  {...rest}
>
  <span class="kerf-cpf-prompt" aria-hidden="true">{prompt}</span>
  <span class="kerf-cpf-cmd">
    <code class="kerf-cpf-code">
      {#if parts}<span class="kerf-cpf-dim">{parts.runner}</span>{parts.rest}{:else}{command}{/if}
    </code>
  </span>
  <span class="kerf-cpf-btnwrap">
    <button type="button" class="kerf-cpf-btn" data-pressed="false" aria-label={label}>
      <svg
        class="kerf-cpf-icon"
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <g class="kerf-cpf-copy">
          <path
            class="kerf-cpf-back"
            d="M15.5 8V6.5A2.5 2.5 0 0 0 13 4H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5H8"
          />
          <rect
            class="kerf-cpf-front"
            x="8.5"
            y="8.5"
            width="11.5"
            height="11.5"
            rx="2.5"
            pathLength="1"
          />
        </g>
        <path
          class="kerf-cpf-check"
          d="M5.5 12.5l4.2 4.2L18.5 7.8"
          pathLength="1"
          stroke-width="2.4"
        />
      </svg>
    </button>
  </span>
  <span class="kerf-cpf-sr" role="status" aria-live="polite"></span>
</div>
