<!-- Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI. -->
<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { highlight, parseNotation, type Highlighted } from './code-comparison.core'
  import { codeComparisonStyles, FILE_ICON, stylesheet } from './code-comparison.styles'

  type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
    class?: string
    beforeCode: string
    afterCode: string
    /** A shiki language name: `ts`, `tsx`, `svelte`, `css`, `bash`… Unknown ones show as plain text. */
    language: string
    filename: string
    beforeLabel?: string
    afterLabel?: string
    /** Colour of the lines marked `[!code highlight]`. Any CSS colour. */
    highlightColor?: string
  }

  let {
    beforeCode,
    afterCode,
    language,
    filename,
    beforeLabel = 'Before',
    afterLabel = 'After',
    highlightColor,
    class: className,
    style,
    ...rest
  }: Props = $props()

  const s = codeComparisonStyles()
  const key = $derived(`${language}\0${beforeCode}\0${afterCode}`)
  let done = $state<{ key: string; before: Highlighted; after: Highlighted }>()

  $effect(() => {
    const current = key
    let live = true
    Promise.all([highlight(beforeCode, language), highlight(afterCode, language)])
      .then(([before, after]) => live && (done = { key: current, before, after }))
      .catch(() => {})
    return () => {
      live = false
    }
  })

  const panes = $derived([
    { source: beforeCode, label: beforeLabel, result: done?.key === key ? done.before : undefined },
    { source: afterCode, label: afterLabel, result: done?.key === key ? done.after : undefined },
  ])
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<div
  class={s.root({ class: className })}
  style="{highlightColor ? `--kerf-cc-highlight:${highlightColor};` : ''}{style ?? ''}"
  {...rest}
>
  <div class={s.grid()}>
    {#each panes as { source, label, result } (label)}
      <div class={s.pane()} data-focus={result?.focus ? '' : undefined}>
        <div class={s.header()}>
          <svg
            class={s.icon()}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            {#each FILE_ICON as d (d)}
              <path {d} />
            {/each}
          </svg>
          {filename}
          <span class={s.label()}>{label}</span>
        </div>
        {#if result}
          <!-- why: the markup comes from shiki, which escapes the code it highlights. -->
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          <div class={s.code()}>{@html result.html}</div>
        {:else}
          <div class={s.code()}><pre><code>{parseNotation(source).code}</code></pre></div>
        {/if}
      </div>
    {/each}
  </div>
  <div class={s.badge()} aria-hidden="true">VS</div>
</div>
