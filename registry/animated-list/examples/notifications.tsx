import type { ReactNode } from 'react'
import { AnimatedList } from '../animated-list'

type Item = { title: string; detail: string; time: string; tone: string; icon: ReactNode }

const notifications: Item[] = [
  {
    title: 'Payment received',
    detail: 'Invoice 1042 · Studio plan',
    time: '15m ago',
    tone: 'bg-primary/15 text-primary',
    icon: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M3 10h18" />
      </>
    ),
  },
  {
    title: 'New sign-up',
    detail: 'Maya joined the workspace',
    time: '12m ago',
    tone: 'bg-highlight/20 text-highlight',
    icon: (
      <>
        <circle cx="12" cy="9" r="3.5" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </>
    ),
  },
  {
    title: 'New message',
    detail: 'Tom replied to your comment',
    time: '9m ago',
    tone: 'bg-destructive/15 text-destructive',
    icon: <path d="M4 5h16v11H9l-5 4z" />,
  },
  {
    title: 'Event moved',
    detail: 'Design review is now at 3 pm',
    time: '6m ago',
    tone: 'bg-secondary text-secondary-foreground',
    icon: (
      <>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M4 10h16M9 3v4M15 3v4" />
      </>
    ),
  },
  {
    title: 'Build passed',
    detail: 'main is live in production',
    time: '3m ago',
    tone: 'bg-primary/15 text-primary',
    icon: <path d="m5 12 5 5 9-10" />,
  },
  {
    title: 'Backup complete',
    detail: '2.4 GB stored in 18 s',
    time: 'now',
    tone: 'bg-highlight/20 text-highlight',
    icon: (
      <>
        <path d="M12 4v11m-4-4 4 4 4-4" />
        <path d="M5 20h14" />
      </>
    ),
  },
]

function Notification({ title, detail, time, tone, icon }: Item) {
  return (
    <figure className="border-border bg-card mx-auto w-full max-w-[400px] rounded-2xl border p-4 transition-transform duration-200 hover:scale-[1.03]">
      <div className="flex items-center gap-3">
        <div className={`${tone} grid size-10 shrink-0 place-items-center rounded-xl`}>
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {icon}
          </svg>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="text-foreground flex items-center gap-2 text-base font-medium">
            <span className="truncate">{title}</span>
            <span className="text-muted-foreground text-xs font-normal">{time}</span>
          </div>
          <p className="text-muted-foreground truncate text-sm">{detail}</p>
        </div>
      </div>
    </figure>
  )
}

export default function AnimatedListNotifications() {
  return (
    <div className="relative h-[420px] w-full max-w-md overflow-hidden mask-[linear-gradient(to_bottom,white_65%,transparent)]">
      <AnimatedList className="h-full">
        {notifications.map((item) => (
          <Notification key={item.title} {...item} />
        ))}
      </AnimatedList>
    </div>
  )
}
