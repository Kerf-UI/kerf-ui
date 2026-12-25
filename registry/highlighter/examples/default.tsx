import { Highlighter } from '../highlighter'

export default function HighlighterDefault() {
  return (
    <div className="bg-background flex min-h-[280px] w-full items-center justify-center overflow-hidden rounded-lg border px-8 py-10">
      <p className="text-foreground max-w-xl text-center text-2xl leading-relaxed font-medium tracking-tight">
        Every component ships for <Highlighter action="underline">React and Svelte</Highlighter>, so
        you copy the code, own it, and <Highlighter action="highlight">change anything</Highlighter>{' '}
        you like.
      </p>
    </div>
  )
}
