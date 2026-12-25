import { BentoCard, BentoGrid } from '../bento-grid'

// Backgrounds drawn with the theme's own colours.
const patterns = {
  dots: {
    backgroundImage: 'radial-gradient(var(--muted-foreground) 1px, transparent 1px)',
    backgroundSize: '16px 16px',
  },
  grid: {
    backgroundImage:
      'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
    backgroundSize: '28px 28px',
  },
  stripes: {
    backgroundImage: 'repeating-linear-gradient(45deg, var(--border) 0 1px, transparent 1px 12px)',
  },
  rings: {
    backgroundImage:
      'repeating-radial-gradient(circle at 85% 15%, transparent 0 20px, var(--border) 20px 21px)',
  },
  steps: {
    backgroundImage:
      'repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px 40px), repeating-linear-gradient(0deg, color-mix(in srgb, var(--primary) 14%, transparent) 0 18px, transparent 18px 36px)',
  },
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const background = (style: React.CSSProperties) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 mask-[linear-gradient(to_bottom,white,transparent_85%)] opacity-60"
    style={style}
  />
)

export default function BentoVertical() {
  return (
    <BentoGrid className="lg:grid-rows-3">
      <BentoCard
        name="Save your files"
        description="We automatically save your files as you type."
        href="#"
        cta="Learn more"
        className="lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:row-end-4"
        icon={
          <svg {...iconProps}>
            <path d="M7 3h7l4 4v14H7z" />
            <path d="M14 3v4h4" />
          </svg>
        }
        background={background(patterns.steps)}
      />
      <BentoCard
        name="Full text search"
        description="Search through all your files in one place."
        href="#"
        cta="Learn more"
        className="lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3"
        icon={
          <svg {...iconProps}>
            <circle cx="11" cy="11" r="6" />
            <path d="m20 20-4.5-4.5" />
          </svg>
        }
        background={background(patterns.grid)}
      />
      <BentoCard
        name="Multilingual"
        description="Supports 100+ languages and counting."
        href="#"
        cta="Learn more"
        className="lg:col-start-1 lg:col-end-2 lg:row-start-3 lg:row-end-4"
        icon={
          <svg {...iconProps}>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
          </svg>
        }
        background={background(patterns.rings)}
      />
      <BentoCard
        name="Calendar"
        description="Use the calendar to filter your files by date."
        href="#"
        cta="Learn more"
        className="lg:col-start-3 lg:col-end-3 lg:row-start-1 lg:row-end-2"
        icon={
          <svg {...iconProps}>
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
        }
        background={background(patterns.dots)}
      />
      <BentoCard
        name="Notifications"
        description="Get notified when someone shares a file or mentions you in a comment."
        href="#"
        cta="Learn more"
        className="lg:col-start-3 lg:col-end-3 lg:row-start-2 lg:row-end-4"
        icon={
          <svg {...iconProps}>
            <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />
          </svg>
        }
        background={background(patterns.stripes)}
      />
    </BentoGrid>
  )
}
