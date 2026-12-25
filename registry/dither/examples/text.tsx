import { Dither } from '../dither'

export default function DitherText() {
  return (
    <div className="bg-background relative isolate h-64 w-full overflow-hidden rounded-lg border md:h-[400px]">
      <Dither
        pattern="clouds"
        colors={['var(--border)', 'var(--highlight)', 'var(--foreground)']}
        intensity={1.1}
      />
      {/* The overlay hides the dots everywhere except inside the letters. */}
      <div className="bg-background absolute inset-0 flex items-center justify-center mix-blend-screen select-none dark:mix-blend-multiply">
        <span className="text-foreground text-7xl leading-none font-black tracking-tighter sm:text-9xl">
          Dither
        </span>
      </div>
    </div>
  )
}
