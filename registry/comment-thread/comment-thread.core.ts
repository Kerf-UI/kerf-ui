// The thread both the React and the Svelte component share: no framework code.
// It keeps the messages, asks for an answer, and knows when one is late or lost.

export type ThreadAuthor<Avatar = string> = {
  name: string
  /** The address of a picture, or anything you render. Initials when left out. */
  avatar?: Avatar | undefined
  /** An assistant gets a mark of its own instead of initials. */
  assistant?: boolean | undefined
}

export type ThreadMessage<Avatar = string> = {
  id: string
  author: ThreadAuthor<Avatar>
  createdAt: Date | number
  text: string
  /** One line about what was done. */
  status?: string | undefined
  /** What the status line unfolds. */
  details?: string[] | undefined
}

/** An answer needs a text; its id, author and time are filled in when left out. */
export type ThreadAnswer<Avatar = string> = Partial<ThreadMessage<Avatar>> & { text: string }

export type CommentThreadOptions<Avatar = string> = {
  /** Controlled messages. Leave them out for a thread that keeps its own. */
  messages?: ThreadMessage<Avatar>[] | undefined
  /** The messages it starts with when uncontrolled. */
  defaultMessages?: ThreadMessage<Avatar>[] | undefined
  /** Called with all the messages when one is added. */
  onMessagesChange?: ((messages: ThreadMessage<Avatar>[]) => void) | undefined
  /** Who writes in the field. */
  currentUser: ThreadAuthor<Avatar>
  /** Who answers. It shows as thinking until the answer is there. */
  assistant?: ThreadAuthor<Avatar> | undefined
  /** Called with a new reply. Return an answer or a promise of one, or nothing. */
  onReply?:
    | ((text: string) => ThreadAnswer<Avatar> | void | Promise<ThreadAnswer<Avatar> | void>)
    | undefined
}

export type ThreadState<Avatar = string> = {
  messages: ThreadMessage<Avatar>[]
  /** The id of the answer on its way. */
  pending?: string | undefined
  /** The last reply got no answer. */
  failed?: boolean | undefined
  /** The time the ages are counted from. 0 until the browser takes over. */
  now: number
  /** When the thread came up. Only what was said since then plays its entrance. */
  since: number
}

/** What is rendered before the engine starts, on the server too. */
export const firstState = <Avatar>(options: CommentThreadOptions<Avatar>): ThreadState<Avatar> => ({
  messages: options.messages ?? options.defaultMessages ?? [],
  now: 0,
  since: Infinity,
})

let made = 0
const newId = () => `${Date.now().toString(36)}-${++made}`

export function createCommentThread<Avatar>(
  root: HTMLElement,
  options: CommentThreadOptions<Avatar>,
  changed: (state: ThreadState<Avatar>) => void,
) {
  let own = firstState(options).messages
  const since = Date.now()
  let pending: string | undefined
  let failed = false
  let asked = ''
  let alive = true

  const publish = () => alive && changed({ messages: own, pending, failed, now: Date.now(), since })
  const add = (message: ThreadMessage<Avatar>) => {
    own = [...own, message]
    options.onMessagesChange?.(own)
  }

  const ask = async () => {
    failed = false
    try {
      const answer = options.onReply?.(asked)
      if (answer) {
        // The answer takes the id of the row that waits for it, and so its place.
        const id = (pending = newId())
        publish()
        const said = await answer
        if (!alive) return
        const author = options.assistant ?? { name: 'Assistant', assistant: true }
        if (said) add({ id, author, createdAt: Date.now(), ...said })
      }
    } catch (error) {
      failed = true
      reportError(error)
    }
    pending = undefined
    publish()
  }

  const clock = setInterval(publish, 60_000)
  publish()

  return {
    update(next: CommentThreadOptions<Avatar>) {
      if (next.messages && next.messages !== options.messages) own = next.messages
      options = next
    },
    /** Posts a reply. False when there is nothing to post or an answer is still on its way. */
    send(draft: string) {
      const text = draft.trim()
      if (!text || pending) return false
      asked = text
      add({ id: newId(), author: options.currentUser, createdAt: Date.now(), text })
      // The list is laid out from its end, so 0 is the latest message.
      root.querySelector('[data-log]')?.scrollTo({ top: 0 })
      void ask()
      return true
    },
    /** Asks again for the answer that never came. */
    retry: () => void ask(),
    destroy() {
      alive = false
      clearInterval(clock)
    },
  }
}

const UNITS = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
] as const
const relative = new Intl.RelativeTimeFormat('en', { style: 'narrow' })
const dated = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** "5min ago". Without a `now`, on the server, the plain date: it is the same everywhere. */
export function age(at: Date | number, now: number) {
  if (!now) return dated.format(at)
  const seconds = (now - +at) / 1000
  const unit = UNITS.find(([, size]) => seconds >= size)
  return unit ? relative.format(-Math.floor(seconds / unit[1]), unit[0]) : 'just now'
}

/** The first letter of the first two words that have one. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .flatMap((word) => word.match(/[\p{L}\p{N}]/u) ?? [])
    .slice(0, 2)
    .join('')
    .toUpperCase()

/** Splits "/edit Shorter" into the command and the rest. A path such as /usr/bin is no command. */
export function readCommand(text: string): [command: string | undefined, rest: string] {
  const [all, command] = text.match(/^\s*(\/[a-z][\w-]*)(?:\s+|$)/i) ?? ['']
  return [command, text.slice(all.length)]
}

/** Moves a picture that does not load out of the way: the initials are under it. */
export function watchPicture(img: HTMLImageElement | null) {
  if (!img) return
  const hide = () => (img.hidden = true)
  if (img.complete && !img.naturalWidth) hide()
  img.onerror = hide
  img.onload = () => (img.hidden = false)
}
