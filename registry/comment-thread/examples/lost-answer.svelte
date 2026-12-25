<script lang="ts">
  import CommentThread from '../comment-thread.svelte'
  import type { ThreadAnswer, ThreadMessage } from '../comment-thread.core'

  const sam = { name: 'Sam Okafor' }
  const kerf = { name: 'Kerf', assistant: true }

  const messages: ThreadMessage[] = [
    {
      id: 'plan',
      author: sam,
      createdAt: Date.now() - 12 * 60_000,
      text: 'Reply here: the first answer gets lost, the second one comes back.',
    },
  ]

  let tries = 0

  async function answer(): Promise<ThreadAnswer> {
    await new Promise((resolve) => setTimeout(resolve, 1400))
    if (++tries % 2) throw new Error('The connection dropped')
    return { text: 'Here it is. Your reply was kept, so you had nothing to type again.' }
  }
</script>

<CommentThread
  title="Lost answer"
  defaultMessages={messages}
  currentUser={sam}
  assistant={kerf}
  onReply={answer}
/>
