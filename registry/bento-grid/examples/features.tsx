import { AnimatedList } from '../../animated-list/animated-list'
import { Marquee } from '../../marquee/marquee'
import { OrbitingCircles } from '../../orbiting-circles/orbiting-circles'
import { BentoCard, BentoGrid } from '../bento-grid'

const files = [
  { name: 'brand.svg', body: 'The mark and the wordmark, as outlined paths.' },
  { name: 'tokens.css', body: 'Every colour and radius the components read.' },
  { name: 'registry.json', body: 'The list of components the CLI can install.' },
  { name: 'kerf-theme.css', body: 'Light and dark in one file, switched at runtime.' },
  { name: 'docs.mdx', body: 'One page per component, with its props.' },
]

const notifications = ['Build passed', 'New sign-up', 'Payment received', 'Backup complete']

const orbitIcon = (paths: React.ReactNode) => (
  <div className="border-border bg-card text-muted-foreground flex size-full items-center justify-center rounded-full border">
    <svg
      viewBox="0 0 24 24"
      className="size-1/2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths}
    </svg>
  </div>
)

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export default function BentoFeatures() {
  return (
    <BentoGrid>
      <BentoCard
        name="Save your files"
        description="We automatically save your files as you type."
        href="#"
        cta="Learn more"
        className="col-span-3 lg:col-span-1"
        icon={
          <svg {...iconProps}>
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
        }
        background={
          <Marquee
            pauseOnHover
            duration={20}
            className="absolute top-10 mask-[linear-gradient(to_top,transparent_40%,white_100%)]"
          >
            {files.map((file) => (
              <figure
                key={file.name}
                className="border-border bg-muted/50 hover:bg-muted w-32 cursor-pointer rounded-xl border p-4 blur-[1px] transition-all duration-300 ease-out hover:blur-none"
              >
                <figcaption className="text-foreground text-sm font-medium">{file.name}</figcaption>
                <blockquote className="text-muted-foreground mt-2 text-xs">{file.body}</blockquote>
              </figure>
            ))}
          </Marquee>
        }
      />
      <BentoCard
        name="Notifications"
        description="Get notified when something happens."
        href="#"
        cta="Learn more"
        className="col-span-3 lg:col-span-2"
        icon={
          <svg {...iconProps}>
            <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />
          </svg>
        }
        background={
          <AnimatedList
            delay={1400}
            className="absolute top-4 right-2 h-[300px] w-full scale-75 mask-[linear-gradient(to_top,transparent_10%,white_100%)] transition-all duration-300 ease-out group-hover:scale-90"
          >
            {notifications.map((title) => (
              <div
                key={title}
                className="border-border bg-card text-foreground mx-auto w-full max-w-[400px] rounded-2xl border p-4 text-base font-medium"
              >
                {title}
              </div>
            ))}
          </AnimatedList>
        }
      />
      <BentoCard
        name="Integrations"
        description="Connect the tools you already use."
        href="#"
        cta="Learn more"
        className="col-span-3 lg:col-span-2"
        icon={
          <svg {...iconProps}>
            <circle cx="6" cy="12" r="2.5" />
            <circle cx="18" cy="6" r="2.5" />
            <circle cx="18" cy="18" r="2.5" />
            <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />
          </svg>
        }
        background={
          <div className="absolute top-2 right-0 h-[260px] w-3/5 transition-all duration-300 ease-out group-hover:scale-105">
            <OrbitingCircles iconSize={36} radius={90} duration={24}>
              {orbitIcon(
                <>
                  <rect x="4" y="5" width="16" height="15" rx="2" />
                  <path d="M4 10h16" />
                </>,
              )}
              {orbitIcon(<path d="M5 12h3l2-5 4 10 2-5h3" />)}
              {orbitIcon(<path d="M4 5h16v11H9l-5 4z" />)}
            </OrbitingCircles>
            <OrbitingCircles iconSize={36} radius={120} duration={36} reverse>
              {orbitIcon(<path d="M13 3 5 14h6l-1 7 8-11h-6z" />)}
              {orbitIcon(<circle cx="12" cy="12" r="8" />)}
              {orbitIcon(<path d="M5 12l5 5 9-10" />)}
              {orbitIcon(<path d="M12 4v16M4 12h16" />)}
            </OrbitingCircles>
          </div>
        }
      />
      <BentoCard
        name="Calendar"
        description="Use the calendar to filter your files by date."
        href="#"
        cta="Learn more"
        className="col-span-3 lg:col-span-1"
        icon={
          <svg {...iconProps}>
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
        }
        background={
          <div
            className="border-border bg-card absolute top-10 right-4 left-4 origin-top rounded-md border mask-[linear-gradient(to_top,transparent_40%,white_100%)] p-3 transition-all duration-300 ease-out group-hover:scale-95"
            aria-hidden="true"
          >
            <p className="text-foreground mb-2 text-center text-sm font-medium">May 2026</p>
            <div className="text-muted-foreground grid grid-cols-7 gap-1 text-center text-xs">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                <span key={i}>{day}</span>
              ))}
              {Array.from({ length: 35 }, (_, i) => i - 4).map((day) => (
                <span
                  key={day}
                  className={
                    day === 11
                      ? 'bg-primary text-primary-foreground rounded-sm'
                      : day < 1
                        ? 'opacity-0'
                        : ''
                  }
                >
                  {day > 0 ? day : '·'}
                </span>
              ))}
            </div>
          </div>
        }
      />
    </BentoGrid>
  )
}
