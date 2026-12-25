import { Pointer } from '../pointer'

export default function PointerColored() {
  return (
    <div className="bg-background relative flex h-[300px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border">
      <h3 className="text-xl font-semibold">Coloured pointer</h3>
      <p className="text-muted-foreground text-sm">The arrow follows the text colour</p>
      <Pointer className="text-highlight" />
    </div>
  )
}
