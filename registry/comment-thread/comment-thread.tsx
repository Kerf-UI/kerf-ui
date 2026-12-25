'use client'

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react'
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

export type { ThreadAnswer, ThreadAuthor, ThreadMessage } from './comment-thread.core'

export type CommentThreadProps = Omit<ComponentProps<'section'>, 'title' | 'children'> &
  CommentThreadOptions<ReactNode> & {
    /** What the thread is about. */
    title?: string
    /** Shows a close button and is called when it is pressed. */
    onClose?: () => void
  }

const styles = commentThreadStyles()

/** A comment and its replies on one cut line, with an assistant that can answer in it. */
export function CommentThread({
  title = 'Comments',
  messages,
  defaultMessages,
  onMessagesChange,
  currentUser,
  assistant,
  onReply,
  onClose,
  className,
  ...props
}: CommentThreadProps) {
  const root = useRef<HTMLElement>(null)
  const thread = useRef<ReturnType<typeof createCommentThread<ReactNode>>>(null)
  const options = { messages, defaultMessages, onMessagesChange, currentUser, assistant, onReply }
  const [state, setState] = useState(() => firstState(options))
  const [draft, setDraft] = useState('')
  const { pending, failed, now, since } = state
  const shown = messages ?? state.messages
  // One list, so the row that waits for an answer is the one that gets it.
  const rows: {
    id: string
    author: ThreadAuthor<ReactNode>
    message?: ThreadMessage<ReactNode>
  }[] = shown.map((message) => ({ id: message.id, author: message.author, message }))
  if (pending && assistant && !shown.some(({ id }) => id === pending)) {
    rows.push({ id: pending, author: assistant })
  }

  useEffect(() => {
    const instance = createCommentThread(root.current!, options, setState)
    thread.current = instance
    return () => instance.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => thread.current?.update(options))

  const send = () => {
    if (thread.current?.send(draft)) setDraft('')
  }

  return (
    <>
      <style href={stylesheet.id} precedence="default">
        {stylesheet.css}
      </style>
      <section ref={root} aria-label={title} className={styles.root({ className })} {...props}>
        <header className={styles.header()}>
          <h3 className={styles.title()} dir="auto">
            {title}
          </h3>
          <span className={styles.count()}>
            {shown.length} {shown.length === 1 ? 'message' : 'messages'}
          </span>
          {onClose && (
            <button type="button" aria-label="Close" className={styles.close()} onClick={onClose}>
              <Icon d={icons.close} className="size-4" />
            </button>
          )}
        </header>

        <div data-log="" role="log" aria-label={title} tabIndex={0} className={styles.log()}>
          <div className={styles.list()}>
            {rows.map(({ id, author, message }) => (
              <Row
                key={id}
                author={author}
                isNew={!message || +message.createdAt >= since}
                waiting={!message}
              >
                <div className={styles.meta()}>
                  <span className={styles.name()} dir="auto">
                    {author.name}
                  </span>
                  {/* why: the page may have been rendered on another day than it is read. */}
                  {message && (
                    <time
                      className={styles.time()}
                      dateTime={new Date(message.createdAt).toISOString()}
                      suppressHydrationWarning
                    >
                      {age(message.createdAt, now)}
                    </time>
                  )}
                </div>
                {message ? (
                  <Said message={message} />
                ) : (
                  <p className={styles.waiting()}>Thinking…</p>
                )}
              </Row>
            ))}
          </div>
        </div>

        {failed && (
          <p role="alert" className={styles.failed()}>
            No answer came back.
            <button
              type="button"
              className={styles.retry()}
              onClick={() => thread.current?.retry()}
            >
              Ask again
            </button>
          </p>
        )}

        <form
          className={styles.form()}
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <Avatar author={currentUser} />
          <textarea
            rows={1}
            aria-label="Reply"
            placeholder={assistant ? `Reply or ask ${assistant.name}` : 'Add a reply'}
            className={styles.field()}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
              event.preventDefault()
              send()
            }}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || !!pending}
            className={styles.send()}
          >
            <Icon d={icons.send} className="size-4" />
          </button>
        </form>
      </section>
    </>
  )
}

function Row({
  author,
  isNew,
  waiting,
  children,
}: {
  author: ThreadAuthor<ReactNode>
  isNew: boolean
  waiting: boolean
  children: ReactNode
}) {
  return (
    <article
      className={styles.item()}
      data-new={isNew || undefined}
      data-assistant={author.assistant || undefined}
      data-waiting={waiting || undefined}
    >
      <div className={styles.fold()}>
        <div className={styles.row()}>
          <Avatar author={author} />
          <div className={styles.body()}>{children}</div>
        </div>
      </div>
    </article>
  )
}

function Said({ message }: { message: ThreadMessage<ReactNode> }) {
  const [command, text] = readCommand(message.text)
  const { status, details } = message
  const line = status && (
    <>
      <span className={styles.check()}>
        <Icon d={icons.check} />
      </span>
      <span className={styles.statusText()} dir="auto">
        {status}
      </span>
    </>
  )
  return (
    <div className={styles.said()}>
      <div>
        <p className={styles.text()} dir="auto">
          {command && <span className={styles.command()}>{command}</span>}
          {text}
        </p>
        {line &&
          (details?.length ? (
            <details className={styles.more()}>
              <summary className={styles.status()}>
                {line}
                <Icon d={icons.chevron} className={styles.chevron()} />
              </summary>
              <ul className={styles.details()}>
                {details.map((detail, i) => (
                  <li
                    key={i}
                    dir="auto"
                    className={styles.detail()}
                    style={{ '--i': i } as CSSProperties}
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <p className={styles.status({ className: 'mt-1.5' })}>{line}</p>
          ))}
      </div>
    </div>
  )
}

function Avatar({ author: { name, avatar, assistant } }: { author: ThreadAuthor<ReactNode> }) {
  const drawn = avatar && typeof avatar !== 'string'
  const marked = !avatar && assistant
  return (
    <span
      aria-hidden="true"
      className={styles.avatar({ className: drawn || marked ? '' : styles.letters() })}
    >
      {drawn ? avatar : marked ? <span className={styles.mark()} /> : initials(name)}
      {typeof avatar === 'string' && avatar && (
        <img ref={watchPicture} src={avatar} alt="" className={styles.picture()} />
      )}
    </span>
  )
}

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
    className={className}
  >
    <path d={d} />
  </svg>
)
