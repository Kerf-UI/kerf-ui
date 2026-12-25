import { useState } from 'react'
import { CommentThread, type ThreadMessage } from '../comment-thread'

const face = (n: number) => `/examples/avatar-circles/person-${n}.svg`
const grace = { name: 'Grace Lindqvist', avatar: face(2) }

const messages: ThreadMessage[] = [
  {
    id: 'one',
    author: { name: 'Ada Moreau', avatar: face(1) },
    createdAt: Date.now() - 26 * 3_600_000,
    text: 'The handle on the second drawer is 4 mm lower than the others.',
  },
  {
    id: 'two',
    author: { name: 'Tomás Reyes' },
    createdAt: Date.now() - 3 * 3_600_000,
    text: 'Good eye. The template slipped, I will drill it again tomorrow morning.',
  },
]

export default function People() {
  const [open, setOpen] = useState(true)

  return open ? (
    <CommentThread
      title="Drawer 2"
      defaultMessages={messages}
      currentUser={grace}
      onClose={() => setOpen(false)}
    />
  ) : (
    <button
      type="button"
      className="text-foreground text-sm underline underline-offset-4"
      onClick={() => setOpen(true)}
    >
      Open the thread
    </button>
  )
}
