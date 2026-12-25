import { CommentThread, type ThreadAnswer, type ThreadMessage } from '../comment-thread'

const ada = { name: 'Ada Moreau', avatar: '/examples/avatar-circles/person-1.svg' }
const kerf = { name: 'Kerf', assistant: true }

const messages: ThreadMessage[] = [
  {
    id: 'ask',
    author: ada,
    createdAt: Date.now() - 6 * 60_000,
    text: '/edit This paragraph says the same thing twice. Can we get to the joint sooner?',
  },
  {
    id: 'done',
    author: kerf,
    createdAt: Date.now() - 5 * 60_000,
    text: 'Done. The joint now comes in the first sentence, and nothing was lost on the way.',
    status: 'Edited 3 passages',
    details: [
      'Cut the opening sentence, which the title already says',
      'Moved the dovetail to the top of the paragraph',
      'Joined the last two sentences into one',
    ],
  },
]

/** Stands in for your own assistant. */
async function answer(text: string): Promise<ThreadAnswer> {
  await new Promise((resolve) => setTimeout(resolve, 2200))
  return {
    text: 'That reads better. I kept your wording and only touched the rhythm.',
    status: 'Edited 1 passage',
    details: [`Asked for: ${text}`, 'Split the longest sentence in two'],
  }
}

export default function Default() {
  return (
    <CommentThread
      title="Second paragraph"
      defaultMessages={messages}
      currentUser={ada}
      assistant={kerf}
      onReply={answer}
    />
  )
}
