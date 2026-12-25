<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import {
    age,
    createCommentThread,
    firstState,
    initials,
    readCommand,
    watchPicture,
    type CommentThreadOptions,
    type ThreadAuthor,
    type ThreadMessage,
  } from './comment-thread.core'
  import { commentThreadStyles, icons, stylesheet } from './comment-thread.styles'

  type Props = Omit<HTMLAttributes<HTMLElement>, 'class' | 'title' | 'children'> &
    CommentThreadOptions<string | Snippet> & {
      /** What the thread is about. */
      title?: string
      /** Shows a close button and is called when it is pressed. */
      onClose?: () => void
      class?: string
    }

  let {
    title = 'Comments',
    messages,
    defaultMessages,
    onMessagesChange,
    currentUser,
    assistant,
    onReply,
    onClose,
    class: className,
    ...rest
  }: Props = $props()

  const styles = commentThreadStyles()
  let root = $state<HTMLElement>()
  let draft = $state('')
  let thread: ReturnType<typeof createCommentThread<string | Snippet>> | undefined
  const options = $derived({
    messages,
    defaultMessages,
    onMessagesChange,
    currentUser,
    assistant,
    onReply,
  })
  let current = $state.raw(untrack(() => firstState(options)))
  const shown = $derived(messages ?? current.messages)
  // One list, so the row that waits for an answer is the one that gets it.
  const rows = $derived<
    { id: string; author: Author; message?: ThreadMessage<string | Snippet> }[]
  >([
    ...shown.map((message) => ({ id: message.id, author: message.author, message })),
    ...(current.pending && assistant && !shown.some(({ id }) => id === current.pending)
      ? [{ id: current.pending, author: assistant }]
      : []),
  ])

  type Author = ThreadAuthor<string | Snippet>

  onMount(() => {
    thread = createCommentThread(root!, options, (next) => (current = next))
    return () => thread?.destroy()
  })

  $effect(() => thread?.update(options))

  function send() {
    if (thread?.send(draft)) draft = ''
  }
</script>

{#snippet icon(d: string, className?: string)}
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    aria-hidden="true"
    class={className}
  >
    <path {d} />
  </svg>
{/snippet}

{#snippet portrait({ name, avatar, assistant: isAssistant }: Author)}
  {@const plain = typeof avatar === 'string' || (!avatar && !isAssistant)}
  <span aria-hidden="true" class={styles.avatar({ class: plain ? styles.letters() : '' })}>
    {#if typeof avatar === 'function'}
      {@render avatar()}
    {:else if plain}
      {initials(name)}
    {:else}
      <span class={styles.mark()}></span>
    {/if}
    {#if typeof avatar === 'string' && avatar}
      <img {@attach watchPicture} src={avatar} alt="" class={styles.picture()} />
    {/if}
  </span>
{/snippet}

{#snippet done(status: string)}
  <span class={styles.check()}>{@render icon(icons.check)}</span>
  <span class={styles.statusText()} dir="auto">{status}</span>
{/snippet}

<!-- why: the stylesheet is a constant of this component, not user content. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
{@html `<style id="${stylesheet.id}">${stylesheet.css}</style>`}

<section bind:this={root} aria-label={title} class={styles.root({ class: className })} {...rest}>
  <header class={styles.header()}>
    <h3 class={styles.title()} dir="auto">{title}</h3>
    <span class={styles.count()}>
      {shown.length}
      {shown.length === 1 ? 'message' : 'messages'}
    </span>
    {#if onClose}
      <button type="button" aria-label="Close" class={styles.close()} onclick={onClose}>
        {@render icon(icons.close, 'size-4')}
      </button>
    {/if}
  </header>

  <!-- why: a scrolling region has to be reachable with the keyboard. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div data-log role="log" aria-label={title} tabindex="0" class={styles.log()}>
    <div class={styles.list()}>
      {#each rows as { id, author, message } (id)}
        <article
          class={styles.item()}
          data-new={!message || +message.createdAt >= current.since || undefined}
          data-assistant={author.assistant || undefined}
          data-waiting={!message || undefined}
        >
          <div class={styles.fold()}>
            <div class={styles.row()}>
              {@render portrait(author)}
              <div class={styles.body()}>
                <div class={styles.meta()}>
                  <span class={styles.name()} dir="auto">{author.name}</span>
                  {#if message}
                    <time
                      class={styles.time()}
                      datetime={new Date(message.createdAt).toISOString()}
                    >
                      {age(message.createdAt, current.now)}
                    </time>
                  {/if}
                </div>
                {#if message}
                  {@const [command, text] = readCommand(message.text)}
                  <div class={styles.said()}>
                    <div>
                      <p class={styles.text()} dir="auto">
                        {#if command}<span class={styles.command()}>{command}</span>{/if}{text}
                      </p>
                      {#if message.status && message.details?.length}
                        <details class={styles.more()}>
                          <summary class={styles.status()}>
                            {@render done(message.status)}
                            {@render icon(icons.chevron, styles.chevron())}
                          </summary>
                          <ul class={styles.details()}>
                            {#each message.details as detail, i (i)}
                              <li dir="auto" class={styles.detail()} style:--i={i}>{detail}</li>
                            {/each}
                          </ul>
                        </details>
                      {:else if message.status}
                        <p class={styles.status({ class: 'mt-1.5' })}>
                          {@render done(message.status)}
                        </p>
                      {/if}
                    </div>
                  </div>
                {:else}
                  <p class={styles.waiting()}>Thinking…</p>
                {/if}
              </div>
            </div>
          </div>
        </article>
      {/each}
    </div>
  </div>

  {#if current.failed}
    <p role="alert" class={styles.failed()}>
      No answer came back.
      <button type="button" class={styles.retry()} onclick={() => thread?.retry()}>
        Ask again
      </button>
    </p>
  {/if}

  <form
    class={styles.form()}
    onsubmit={(event) => {
      event.preventDefault()
      send()
    }}
  >
    {@render portrait(currentUser)}
    <textarea
      rows="1"
      aria-label="Reply"
      placeholder={assistant ? `Reply or ask ${assistant.name}` : 'Add a reply'}
      class={styles.field()}
      bind:value={draft}
      onkeydown={(event) => {
        if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
        event.preventDefault()
        send()
      }}></textarea>
    <button
      type="submit"
      aria-label="Send"
      disabled={!draft.trim() || !!current.pending}
      class={styles.send()}
    >
      {@render icon(icons.send, 'size-4')}
    </button>
  </form>
</section>
