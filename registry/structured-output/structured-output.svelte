<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    atPath,
    copyJson,
    nameOf,
    summary,
    tokens,
    type StructuredOutputField,
  } from './structured-output.core'
  import { icons, structuredOutputStyles, stylesheet, tokenClass } from './structured-output.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'title' | 'children'> & {
    /** What the value is, such as the name of its schema. */
    title: string
    value: Record<string, unknown>
    /** The fields to show, in order, and where each one stands. */
    fields: StructuredOutputField[]
    /** Shows a button to check again, and is called when it is pressed. */
    onRetry?: () => void
    class?: string
  }

  let { title, value, fields, onRetry, class: className, ...rest }: Props = $props()

  const styles = structuredOutputStyles()
  let copied = $state(false)
  const { state: stage, text, progress, current } = $derived(summary(fields))

  $effect(() => {
    if (!copied) return
    const timer = setTimeout(() => (copied = false), 1600)
    return () => clearTimeout(timer)
  })
</script>

{#snippet icon(d: string)}
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
    class="size-4"
  >
    <path {d} pathLength="1" />
  </svg>
{/snippet}

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<section
  aria-label={title}
  aria-busy={stage === 'pending' || undefined}
  data-state={stage}
  class={styles.root({ class: className })}
  {...rest}
>
  <header class={styles.header()}>
    <h3 class={styles.title()} {title}>{title}</h3>
    <span data-state={stage} class={styles.status()}>{text}</span>
    <!-- Said once it is over, not at every field. -->
    <span role="status" class="sr-only">
      {copied ? 'Copied' : stage === 'pending' ? 'Checking' : text}
    </span>
    <button
      type="button"
      aria-label="Copy JSON"
      title="Copy JSON"
      class={styles.action()}
      onclick={async () => (copied = await copyJson(value))}
    >
      {@render icon(copied ? icons.valid : icons.copy)}
    </button>
    {#if onRetry}
      <button
        type="button"
        aria-label="Check again"
        title="Check again"
        class={styles.action()}
        onclick={onRetry}
      >
        {@render icon(icons.retry)}
      </button>
    {/if}
  </header>
  <div aria-hidden="true" class={styles.progress()} style:--p={progress}></div>
  {#if fields.length}
    <div class={styles.body()}>
      <p aria-hidden="true" class={styles.brace()}>&lbrace;</p>
      <ul>
        {#each fields as field, i (field.path)}
          {@const content = atPath(value, field.path)}
          {@const [lead, name] = nameOf(field)}
          <li
            data-status={field.status}
            data-current={i === current || undefined}
            class={styles.field()}
          >
            <span class={styles.mark()}>
              {#if field.status !== 'pending'}
                {#key field.status}
                  <span
                    class={field.status === 'invalid' ? 'text-highlight' : 'text-muted-foreground'}
                  >
                    {@render icon(icons[field.status])}
                  </span>
                {/key}
              {/if}
            </span>
            <div class={styles.content()}>
              <p class={styles.line()}>
                <span class={styles.lead()}>{lead}</span><span class={styles.name()}>
                  {name}
                </span><span class={styles.lead()}>:</span>
                <span class={styles.value()}>
                  {#key JSON.stringify(content)}<span>
                      {#each tokens(content) as { text, as }, at (at)}<span
                          class={as && tokenClass[as]}
                        >
                          {text}
                        </span>{/each}
                    </span>{/key}
                </span>{#if i < fields.length - 1}<span class={styles.lead()}>,</span>{/if}
                {#if field.status !== 'valid'}
                  <span class="sr-only">
                    {field.status === 'invalid' ? 'invalid' : 'not checked yet'}
                  </span>
                {/if}
              </p>
              <div class={styles.issue()}>
                <div>
                  {#if field.status === 'invalid' && field.issue}
                    <p class={styles.issueText()}>{field.issue}</p>
                  {/if}
                </div>
              </div>
            </div>
          </li>
        {/each}
      </ul>
      <p aria-hidden="true" class={styles.brace()}>&rbrace;</p>
    </div>
  {:else}
    <p class={styles.empty()}>Nothing to check yet.</p>
  {/if}
</section>
