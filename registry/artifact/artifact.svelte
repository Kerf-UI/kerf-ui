<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    copyText,
    extensionOf,
    isMarkdown,
    mergeTexts,
    pieces,
    readVersion,
    saveFile,
    settle,
    showFirstChange,
    stateOf,
    type ArtifactVersion,
  } from './artifact.core'
  import { artifactStyles, icons, stylesheet } from './artifact.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
    /** File name, with its extension. */
    name: string
    /** What it is, such as "TypeScript". */
    type?: string
    /** Used for the download, and to read a file as markdown when its name does not say so. */
    mimeType?: string
    /** Every version, the newest first. */
    versions: ArtifactVersion[]
    /** The id of the version on show. */
    value?: string
    /** The version it starts on. Without one it follows the newest. */
    defaultValue?: string
    onValueChange?: (id: string) => void
    /** Starts with the changed lines marked. */
    defaultShowChanges?: boolean
    class?: string
  }

  let {
    name,
    type,
    mimeType,
    versions,
    value,
    defaultValue,
    onValueChange,
    defaultShowChanges = false,
    class: className,
    ...rest
  }: Props = $props()

  const group = $props.id()
  let body = $state<HTMLElement>()
  let picked = $state(untrack(() => defaultValue))
  let marked = $state(untrack(() => defaultShowChanges))
  let copied = $state(false)
  const prose = $derived(isMarkdown(name, mimeType))
  const lines = $derived(
    mergeTexts(versions.flatMap(({ content }) => content ?? []).reverse(), prose),
  )
  const shown = $derived(readVersion(versions, lines, value ?? picked, prose))
  const version = $derived(shown.version)
  const pictures = $derived(versions.filter(({ imageUrl }) => imageUrl))
  const showsPicture = $derived(Boolean(version?.imageUrl))
  const changes = $derived(shown.added + shown.removed)
  const styles = $derived(artifactStyles({ prose }))

  onMount(() => settle(body))
  $effect(() => {
    if (!copied) return
    const timer = setTimeout(() => (copied = false), 1600)
    return () => clearTimeout(timer)
  })

  function pick(id: string) {
    picked = id
    onValueChange?.(id)
    void showFirstChange(body)
  }
</script>

{#snippet icon(d: string)}
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path {d} />
  </svg>
{/snippet}

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<section aria-label={name} class={styles.root({ class: className })} {...rest}>
  <header class={styles.header()}>
    <span aria-hidden="true" class={styles.tile()}>{extensionOf(name) ?? 'file'}</span>
    <span class={styles.name()} title={name}>{name}</span>
    <span class={styles.meta()}>{[type, shown.length].filter(Boolean).join(' · ')}</span>
    <button
      type="button"
      aria-label="Copy"
      title="Copy"
      disabled={version?.content === undefined}
      class={styles.action({ class: 'ml-auto [&_svg]:size-4' })}
      onclick={async () => (copied = await copyText(version?.content ?? ''))}
    >
      {@render icon(copied ? icons.check : icons.copy)}
    </button>
    <button
      type="button"
      aria-label="Download"
      title="Download"
      disabled={!version || !(version.content ?? version.downloadUrl ?? version.imageUrl)}
      class={styles.action({ class: '[&_svg]:size-4' })}
      onclick={() => version && saveFile(name, version, mimeType)}
    >
      {@render icon(icons.download)}
    </button>
    <span role="status" class="sr-only">{copied ? 'Copied' : ''}</span>
  </header>

  {#if versions.length > 1}
    <fieldset class={styles.ruler()} style:--n={versions.length} style:--i={shown.place}>
      <legend class="sr-only">Version</legend>
      <div class={styles.scale()}>
        {#each versions.toReversed() as { id, label } (id)}
          <label data-on={id === version?.id || undefined} class={styles.version()}>
            <input
              type="radio"
              name={group}
              value={id}
              checked={id === version?.id}
              onchange={() => pick(id)}
              class="sr-only"
            />
            {label}
          </label>
        {/each}
        <span aria-hidden="true" class={styles.blade()}></span>
      </div>
    </fieldset>
  {/if}

  {#if version?.description || version?.by || version?.time || changes > 0}
    <div class={styles.notes()}>
      <div class={styles.note()}>
        {#if version?.description}<p>{version.description}</p>{/if}
        <p class={styles.by()}>{[version?.by, version?.time].filter(Boolean).join(' · ')}</p>
      </div>
      {#if changes > 0}
        <button
          type="button"
          aria-pressed={marked}
          aria-label={`Mark what changed since ${shown.before?.label}: ${shown.added} added, ${shown.removed} removed`}
          class={styles.changes()}
          onclick={() => {
            marked = !marked
            void showFirstChange(body)
          }}
        >
          <span>+{shown.added}</span>
          <span class={styles.share()} style:--p={`${(shown.added / changes) * 100}%`}></span>
          <span class={styles.cut()}>−{shown.removed}</span>
        </button>
      {/if}
    </div>
  {/if}

  {#if lines.length > 0}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      bind:this={body}
      role="region"
      aria-label={`Content of ${name}`}
      tabindex="0"
      hidden={showsPicture || shown.at < 0}
      data-prose={prose || undefined}
      class={styles.body()}
    >
      {#each lines as line (line.id)}
        {@const state = stateOf(line, shown.at, marked)}
        <div data-state={state} data-kind={line.kind} class={styles.line()}>
          <div class={styles.fold()}>
            <div class={styles.row()}>
              {#if state === 'added' || state === 'removed'}
                <i class={styles.noteFor()}>{state}: </i>
              {/if}
              <!-- An empty line is still a line in what the reader copies. -->
              <div class={styles.text()}>
                {line.indent}<span>
                  {#each pieces(line, prose) as { text, as }, i (i)}{#if as}<svelte:element
                        this={as}
                      >
                        {text}
                      </svelte:element>{:else}{text}{/if}{/each}{#if !line.text}<br />{/if}
                </span>
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
  {#if pictures.length > 0}
    <div hidden={!showsPicture} class={styles.pictures()}>
      {#each pictures as { id, label, imageUrl } (id)}
        <div data-on={id === version?.id || undefined} class={styles.picture()}>
          <img src={imageUrl} alt={`${name}, ${label}`} class={styles.image()} />
        </div>
      {/each}
    </div>
  {/if}
  {#if !showsPicture && shown.at < 0}
    <p class={styles.empty()}>No preview for this version.</p>
  {/if}
</section>
