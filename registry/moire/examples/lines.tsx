import { Moire } from '../moire'

export default function MoireLines() {
  return (
    <Moire className="h-72 w-full rounded-lg border md:h-[500px]" pattern="lines" spacing={6}>
      <div className="flex size-full items-end p-8">
        <p className="text-foreground bg-background max-w-sm rounded-md px-3 py-2 text-3xl leading-tight font-semibold tracking-tight">
          Two screens, one pattern.
        </p>
      </div>
    </Moire>
  )
}
