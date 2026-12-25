<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    handoffStyles,
    initials,
    statusWords,
    stylesheet,
    type HandoffStatus,
  } from './handoff.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'children'> & {
    /** Who hands the work over. */
    from: string
    /** Who takes it. */
    to: string
    /** What was asked. */
    task: string
    status: HandoffStatus
    /** What came back, or why nothing did. */
    result?: string
    /** Shows a link to the other agent's thread, and is called when it is pressed. */
    onOpen?: () => void
    class?: string
  }

  let { from, to, task, status, result, onOpen, class: className, ...rest }: Props = $props()

  const styles = $derived(handoffStyles({ failed: status === 'failed' }))
</script>

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<article
  aria-label={`Handed off from ${from} to ${to}`}
  aria-busy={status === 'active' || undefined}
  data-status={status}
  class={styles.root({ class: className })}
  {...rest}
>
  <div class={styles.ends()}>
    <span class={styles.agent()}>
      <span aria-hidden="true" class={styles.tile()}>{initials(from)}</span>
      <span class={styles.name()} title={from}>{from}</span>
    </span>
    <span aria-hidden="true" class={styles.rail()}><span class={styles.block()}></span></span>
    <span class={styles.agent()}>
      <span class={styles.name()} title={to}>{to}</span>
      <span aria-hidden="true" class={styles.mark()}></span>
    </span>
  </div>
  <p class={styles.task()}>{task}</p>
  <div data-open={result ? '' : undefined} class={styles.result()}>
    <div>
      {#if result}<p class={styles.resultText()}>{result}</p>{/if}
    </div>
  </div>
  <footer class={styles.footer()}>
    <span role="status" class={styles.status()}>{statusWords[status]}</span>
    {#if onOpen}
      <button type="button" class={styles.open()} onclick={onOpen}>Open {to}’s thread</button>
    {/if}
  </footer>
</article>
