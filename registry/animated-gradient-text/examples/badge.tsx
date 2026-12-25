import { AnimatedGradientText } from '../animated-gradient-text'

export default function AnimatedGradientTextBadge() {
  return (
    <div className="flex w-full items-center justify-center px-6">
      <a
        href="#top"
        className="group text-foreground inline-flex items-center gap-2 rounded-[99px] bg-[color-mix(in_srgb,var(--foreground)_8%,var(--background))] px-5 py-2.5 text-[15px] font-medium tracking-[-0.01em] shadow-[inset_0_1px_0_rgba(255,255,255,.08)] transition-[transform,box-shadow] duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] outline-none hover:-translate-y-px focus-visible:shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--primary)] active:scale-[.94] active:duration-[90ms]"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-primary size-4 transition-transform duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] group-hover:scale-110"
        >
          <path d="M8 1.5l1.4 4.1 4.1 1.4-4.1 1.4L8 12.5 6.6 8.4 2.5 7l4.1-1.4L8 1.5z" />
        </svg>
        <AnimatedGradientText>Introducing Kerf UI</AnimatedGradientText>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-muted-foreground size-4 transition-transform duration-[420ms] ease-[cubic-bezier(.3,1.5,.4,1)] group-hover:translate-x-1"
        >
          <path d="M6 3l5 5-5 5" />
        </svg>
      </a>
    </div>
  )
}
