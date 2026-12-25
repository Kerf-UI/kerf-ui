import { AnimatedBackground } from '../animated-background'

const links = ['Docs', 'Components', 'Themes', 'Registry', 'Sponsors']

export default function AnimatedBackgroundHoverTabs() {
  return (
    <nav aria-label="Example">
      <AnimatedBackground
        trigger="hover"
        className="inline-flex gap-1 rounded-[99px] bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] p-1"
        highlightClassName="border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,.08)] rounded-[99px]"
      >
        {links.map((link) => (
          <a
            key={link}
            href="#"
            data-id={link}
            onClick={(e) => e.preventDefault()}
            className="text-muted-foreground hover:text-foreground focus-visible:text-foreground cursor-pointer rounded-[99px] px-5 py-2.5 text-[15px] font-medium tracking-[-0.01em] transition-[color,transform] duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] outline-none focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] active:scale-[.94] active:duration-[90ms]"
          >
            {link}
          </a>
        ))}
      </AnimatedBackground>
    </nav>
  )
}
