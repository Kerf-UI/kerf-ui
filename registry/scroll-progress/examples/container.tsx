import { ScrollProgress } from '../scroll-progress'

const paragraphs = [
  'A registry is a folder of source files. You copy a component into your project and it is yours.',
  'There is no runtime to version and no wrapper to fight. Open the file, change the line, ship it.',
  'Every component comes in two flavours, React and Svelte, with the same behaviour on both sides.',
  'Themes are plain CSS variables. Switch the scope and every component repaints, canvas included.',
  'Motion respects the visitor: with reduced motion on, you get a still, finished frame instead.',
  'Accessibility is not a layer on top. Decorative parts are hidden, real text stays readable.',
]

export default function Container() {
  return (
    <div className="border-border bg-card w-full max-w-md overflow-hidden rounded-md border">
      <div className="h-56 overflow-y-auto">
        <ScrollProgress container="parent" />
        <div className="flex flex-col gap-4 p-5">
          <h3 className="text-foreground text-lg font-semibold tracking-tight">Why a registry</h3>
          {paragraphs.map((text) => (
            <p key={text} className="text-muted-foreground text-sm leading-relaxed">
              {text}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}
